import mongoose from "mongoose";

const notificationSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    title: { type: String, required: true },
    message: { type: String, required: true },
    type: {
      type: String,
      enum: ['leave', 'payroll', 'announcement', 'attendance', 'general'],
      default: 'general',
    },
    isRead: { type: Boolean, default: false },
    link: { type: String }, // Optional deep link
  },
  { timestamps: true }
);

export const notificationModel = mongoose.model('Notification', notificationSchema);
