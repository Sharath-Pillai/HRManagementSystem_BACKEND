import mongoose from "mongoose";

const candidateSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, lowercase: true },
    phone: { type: String },
    resume: { type: String }, // Cloudinary URL
    positionApplied: { type: mongoose.Schema.Types.ObjectId, ref: 'Job', required: true },
    coverLetter: { type: String },
    status: {
      type: String,
      enum: ['applied', 'shortlisted', 'interview', 'selected', 'rejected'],
      default: 'applied',
    },
    interviews: [
      {
        scheduledAt: Date,
        type: { type: String, enum: ['phone', 'video', 'in-person'] },
        notes: String,
        interviewedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
      },
    ],
    notes: { type: String },
    source: { type: String }, // e.g. LinkedIn, Referral
  },
  { timestamps: true }
);

export const candidateModel = mongoose.model('Candidate', candidateSchema);
