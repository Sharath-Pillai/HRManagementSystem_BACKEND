let io;

export const initSocket = (socketIo) => {
  io = socketIo;

  io.on("connection", (socket) => {
    console.log(`🔌 Socket connected: ${socket.id}`);

    // Join user's personal room
    socket.on("join", (userId) => {
      socket.join(`user:${userId}`);
      console.log(`👤 User ${userId} joined room`);
    });

    socket.on("disconnect", () => {
      console.log(`🔌 Socket disconnected: ${socket.id}`);
    });
  });
};

export const emitToUser = (userId, event, data) => {
  if (io) {
    io.to(`user:${userId}`).emit(event, data);
  }
};

export const emitToAll = (event, data) => {
  if (io) {
    io.emit(event, data);
  }
};

export const emitNewNotification = (userId, notification) => {
  emitToUser(userId, "new_notification", notification);
};

export const emitAttendanceUpdate = (attendanceData) => {
  emitToAll("attendance_update", attendanceData);
};
