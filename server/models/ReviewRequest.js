import mongoose from 'mongoose';

const FeedbackSchema = new mongoose.Schema({
  reviewer: { type: String, required: true },
  date: { type: String, required: true },
  rating: { type: Number, default: 5 },
  comments: { type: String, required: true }
});

const ReviewRequestSchema = new mongoose.Schema({
  studentId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  projectTitle: { type: String, required: true },
  requestedMentor: { type: String, required: true },
  avatar: { type: String, required: true },
  company: { type: String, required: true },
  status: { type: String, enum: ['Reviewed', 'Pending Review'], default: 'Pending Review' },
  requestDate: { type: String, required: true },
  reviewMessage: { type: String, required: true },
  feedback: FeedbackSchema
}, { timestamps: true });

export default mongoose.model('ReviewRequest', ReviewRequestSchema);
