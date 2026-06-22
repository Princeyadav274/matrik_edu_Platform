import mongoose from 'mongoose';

const ModuleSchema = new mongoose.Schema({
  title: { type: String, required: true },
  duration: { type: String, required: true },
  completed: { type: Boolean, default: false }
});

const CourseSchema = new mongoose.Schema({
  title: { type: String, required: true },
  instructor: { type: String, required: true },
  role: { type: String, required: true },
  rating: { type: Number, default: 4.8 },
  studentsCount: { type: Number, default: 0 },
  type: { type: String, enum: ['preposted', 'live'], default: 'preposted' },
  price: { type: String, required: true },
  image: { type: String, default: '' },
  description: { type: String, required: true },
  duration: { type: String, required: true },
  scheduledAt: { type: String }, // For live courses
  registered: { type: Boolean, default: false },
  modules: [ModuleSchema]
}, { timestamps: true });

export default mongoose.model('Course', CourseSchema);
