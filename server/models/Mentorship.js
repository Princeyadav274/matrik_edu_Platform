import mongoose from 'mongoose';

const MilestoneSchema = new mongoose.Schema({
  text: { type: String, required: true },
  status: { type: String, enum: ['done', 'progress', 'todo'], default: 'todo' }
});

const ChatMessageSchema = new mongoose.Schema({
  sender: { type: String, enum: ['mentor', 'user'], required: true },
  text: { type: String, required: true },
  time: { type: String, default: 'Just now' }
});

const MentorshipSchema = new mongoose.Schema({
  studentId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  mentor: {
    id: { type: String, required: true },
    name: { type: String, required: true },
    avatar: { type: String, required: true },
    role: { type: String, required: true },
    title: { type: String, required: true },
    company: { type: String, required: true },
    monthlyRate: { type: String, required: true },
    skills: [String],
    experience: { type: String }
  },
  projectTitle: { type: String, required: true },
  projectDescription: { type: String, default: '' },
  progress: { type: Number, default: 0 },
  milestones: [MilestoneSchema],
  chat: [ChatMessageSchema]
}, { timestamps: true });

export default mongoose.model('Mentorship', MentorshipSchema);
