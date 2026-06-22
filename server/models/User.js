import mongoose from 'mongoose';

const UserSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  avatar: { type: String, default: '' },
  role: { type: String, enum: ['Admin', 'Student', 'Mentor', 'Industry Expert'], default: 'Student' },
  walletBalance: { type: Number, default: 120.00 },
  subscriptionStatus: { type: String, default: 'Premium' },
  theme: { type: String, enum: ['dark', 'light', 'comfort'], default: 'dark' },
  trials: [{
    courseId: { type: String },
    startDate: { type: Date, default: Date.now }
  }],
  mentorStatus: { type: String, default: 'Not Applied' },
  mentorApplication: { type: mongoose.Schema.Types.Mixed, default: {} }
}, { timestamps: true });

export default mongoose.model('User', UserSchema);
