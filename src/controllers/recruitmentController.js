import { jobModel } from '../models/Job.js';
import { candidateModel } from '../models/Candidate.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { apiResponse } from '../utils/apiResponse.js';
import { uploadToCloudinary } from '../middleware/uploadMiddleware.js';

// ─── JOB CONTROLLERS ────────────────────────────────────────────────────────

const getJobs = asyncHandler(async (req, res) => {
  const { status, department } = req.query;
  const query = {};
  if (status) query.status = status;
  if (department) query.department = department;
  const jobs = await jobModel.find(query).populate('department', 'name').populate('postedBy', 'name').sort({ createdAt: -1 });
  apiResponse.success(res, 200, 'Jobs fetched.', jobs);
});

const createJob = asyncHandler(async (req, res) => {
  const job = await jobModel.create({ ...req.body, postedBy: req.user._id });
  apiResponse.success(res, 201, 'Job posted.', job);
});

const updateJob = asyncHandler(async (req, res) => {
  const job = await jobModel.findByIdAndUpdate(req.params.id, req.body, { new: true });
  if (!job) return apiResponse.error(res, 404, 'Job not found.');
  apiResponse.success(res, 200, 'Job updated.', job);
});

const deleteJob = asyncHandler(async (req, res) => {
  await jobModel.findByIdAndDelete(req.params.id);
  apiResponse.success(res, 200, 'Job deleted.');
});

// ─── CANDIDATE CONTROLLERS ──────────────────────────────────────────────────

const getCandidates = asyncHandler(async (req, res) => {
  const { jobId, status } = req.query;
  const query = {};
  if (jobId) query.positionApplied = jobId;
  if (status) query.status = status;
  const candidates = await candidateModel.find(query).populate('positionApplied', 'title').sort({ createdAt: -1 });
  apiResponse.success(res, 200, 'Candidates fetched.', candidates);
});

const createCandidate = asyncHandler(async (req, res) => {
  let resumeUrl = '';
  if (req.file) {
    const result = await uploadToCloudinary(req.file.buffer, 'hrms/resumes', 'raw');
    resumeUrl = result?.secure_url || '';
  }
  const candidate = await candidateModel.create({ ...req.body, resume: resumeUrl });
  apiResponse.success(res, 201, 'Candidate added.', candidate);
});

const updateCandidateStatus = asyncHandler(async (req, res) => {
  const candidate = await candidateModel.findByIdAndUpdate(
    req.params.id,
    { status: req.body.status, notes: req.body.notes },
    { new: true }
  );
  if (!candidate) return apiResponse.error(res, 404, 'Candidate not found.');
  apiResponse.success(res, 200, 'Candidate status updated.', candidate);
});

const scheduleInterview = asyncHandler(async (req, res) => {
  const candidate = await candidateModel.findById(req.params.id);
  if (!candidate) return apiResponse.error(res, 404, 'Candidate not found.');
  candidate.interviews.push({ ...req.body, interviewedBy: req.user._id });
  candidate.status = 'interview';
  await candidate.save();
  apiResponse.success(res, 200, 'Interview scheduled.', candidate);
});

export const recruitmentControllerFn = { getJobs, createJob, updateJob, deleteJob, getCandidates, createCandidate, updateCandidateStatus, scheduleInterview };
