import mongoose from "mongoose";

const auditLogSchema = new mongoose.Schema(
  {
    actor: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    action: { type: String, required: true }, // e.g. 'CREATE_EMPLOYEE', 'DELETE_LEAVE'
    target: { type: String }, // e.g. 'Employee:EMP-0001'
    details: { type: mongoose.Schema.Types.Mixed },
    ipAddress: { type: String },
    userAgent: { type: String },
  },
  { timestamps: true }
);

export const auditLogModel = mongoose.model('AuditLog', auditLogSchema);
