import mongoose from 'mongoose';

const ChatMessageSchema = new mongoose.Schema({
  sender: { type: String, enum: ['user', 'tutor'], required: true },
  text: { type: String, required: true },
  time: { type: String, required: true }
});

const DoubtSchema = new mongoose.Schema({
  studentId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  studentName: { type: String, required: true },
  courseId: { type: String, required: true }, // Can be string id like "course-1" or objectId
  courseTitle: { type: String, required: true },
  tutorName: { type: String, required: true }, // David Miller or Sophia Chen
  status: { type: String, enum: ['Unresolved', 'Resolved'], default: 'Unresolved' },
  chat: [ChatMessageSchema]
}, { timestamps: true });

export default mongoose.model('Doubt', DoubtSchema);
