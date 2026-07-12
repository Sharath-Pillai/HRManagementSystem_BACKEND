import { attendanceModel } from "../models/Attendance";
import { employeeModel } from "../models/Employee";


const apiResponse = {
  success: (res, statusCode, message, data = null) => {
    const response = { success: true, message };
    if (data !== null) response.data = data;
    return res.status(statusCode).json(response);
  },
  error: (res, statusCode, message, errors = null) => {
    const response = { success: false, message };
    if (errors !== null) response.errors = errors;
    return res.status(statusCode).json(response);
  },
};

const asyncHandler = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};


const generateEmployeeId = async () => {
  const lastEmployee = await Employee.findOne().sort({ createdAt: -1 }).select('employeeId');
  if (!lastEmployee || !lastEmployee.employeeId) return 'EMP-0001';
  const lastNumber = parseInt(lastEmployee.employeeId.split('-')[1], 10);
  const newNumber = String(lastNumber + 1).padStart(4, '0');
  return `EMP-${newNumber}`;
};

const getTodayStart=()=>{
    const d=new Date();
    d.setHours(0,0,0,0)
    return d;
}


// @desc    Clock In
// @route   POST /api/attendance/checkin
// @access  Private (employee)
const checkIn = asyncHandler(async (req, res) => {
  const employee = await Employee.findOne({ user: req.user._id });
  if (!employee) return apiResponse.error(res, 404, 'Employee record not found.');

  const today = getTodayStart();
  const existing = await Attendance.findOne({ employee: employee._id, date: today });
  if (existing && existing.checkIn) {
    return apiResponse.error(res, 400, 'Already checked in today.');
  }

  const now = new Date();
  const checkInHour = now.getHours();
  let status = 'present';
  if (checkInHour >= 10) status = 'late'; // Late if after 10 AM

  const attendance = await Attendance.findOneAndUpdate(
    { employee: employee._id, date: today },
    { checkIn: now, status },
    { upsert: true, new: true, setDefaultsOnInsert: true }
  ).populate('employee', 'firstName lastName employeeId');

  emitAttendanceUpdate({ type: 'checkin', attendance });
  apiResponse.success(res, 200, 'Checked in successfully.', attendance);
});

// @desc    Clock Out
// @route   POST /api/attendance/checkout
// @access  Private (employee)
const checkOut = asyncHandler(async (req, res) => {
  const employee = await Employee.findOne({ user: req.user._id });
  if (!employee) return apiResponse.error(res, 404, 'Employee record not found.');

  const today = getTodayStart();
  const attendance = await Attendance.findOne({ employee: employee._id, date: today });
  if (!attendance || !attendance.checkIn) {
    return apiResponse.error(res, 400, 'You have not checked in today.');
  }
  if (attendance.checkOut) {
    return apiResponse.error(res, 400, 'Already checked out today.');
  }

  const now = new Date();
  const totalMs = now - attendance.checkIn;
  const totalHours = parseFloat((totalMs / (1000 * 60 * 60)).toFixed(2));

  if (totalHours < 4) attendance.status = 'half-day';

  attendance.checkOut = now;
  attendance.totalHours = totalHours;
  await attendance.save();

  emitAttendanceUpdate({ type: 'checkout', attendance });
  apiResponse.success(res, 200, 'Checked out successfully.', attendance);
});

// @desc    Get attendance (admin: all, employee: own)
// @route   GET /api/attendance
// @access  Private
const getAttendance = asyncHandler(async (req, res) => {
  const { date, employeeId, month, year, page = 1, limit = 30 } = req.query;
  const query = {};

  if (req.user.role === 'employee') {
    const emp = await Employee.findOne({ user: req.user._id });
    if (!emp) return apiResponse.error(res, 404, 'Employee not found.');
    query.employee = emp._id;
  } else {
    if (employeeId) query.employee = employeeId;
  }

  if (date) {
    const d = new Date(date);
    d.setHours(0, 0, 0, 0);
    query.date = d;
  } else if (month && year) {
    query.date = {
      $gte: new Date(year, month - 1, 1),
      $lt: new Date(year, month, 1),
    };
  }

  const skip = (parseInt(page) - 1) * parseInt(limit);
  const [records, total] = await Promise.all([
    Attendance.find(query)
      .populate('employee', 'firstName lastName employeeId department')
      .skip(skip)
      .limit(parseInt(limit))
      .sort({ date: -1 }),
    Attendance.countDocuments(query),
  ]);

  apiResponse.success(res, 200, 'Attendance fetched.', {
    records,
    pagination: { total, page: parseInt(page), limit: parseInt(limit) },
  });
});

// @desc    Get attendance report (monthly summary)
// @route   GET /api/attendance/report
// @access  Private (hr, manager)
const getAttendanceReport = asyncHandler(async (req, res) => {
  const { month = new Date().getMonth() + 1, year = new Date().getFullYear() } = req.query;

  const startDate = new Date(year, month - 1, 1);
  const endDate = new Date(year, month, 1);

  const report = await Attendance.aggregate([
    { $match: { date: { $gte: startDate, $lt: endDate } } },
    {
      $group: {
        _id: '$employee',
        present: { $sum: { $cond: [{ $eq: ['$status', 'present'] }, 1, 0] } },
        absent: { $sum: { $cond: [{ $eq: ['$status', 'absent'] }, 1, 0] } },
        late: { $sum: { $cond: [{ $eq: ['$status', 'late'] }, 1, 0] } },
        halfDay: { $sum: { $cond: [{ $eq: ['$status', 'half-day'] }, 1, 0] } },
        totalHours: { $sum: '$totalHours' },
      },
    },
    {
      $lookup: {
        from: 'employees',
        localField: '_id',
        foreignField: '_id',
        as: 'employee',
      },
    },
    { $unwind: '$employee' },
  ]);

  apiResponse.success(res, 200, 'Attendance report generated.', report);
});

export = { checkIn, checkOut, getAttendance, getAttendanceReport };
