import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import dotenv from 'dotenv';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

// Import Mongoose Models
import User from './models/User.js';
import Course from './models/Course.js';
import Mentorship from './models/Mentorship.js';
import ReviewRequest from './models/ReviewRequest.js';
import Doubt from './models/Doubt.js';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const backupFilePath = path.resolve(__dirname, 'data.json');

const app = express();
app.use(cors());
app.use(express.json());

let dbConnected = false;

// Connect to MongoDB
const connectDB = async () => {
  const uri = process.env.MONGODB_URI || 'mongodb://localhost:27017/matrik';
  try {
    mongoose.set('strictQuery', false);
    await mongoose.connect(uri, { serverSelectionTimeoutMS: 2000 });
    dbConnected = true;
    console.log('✓ Connected to MongoDB database successfully!');
  } catch (err) {
    console.warn('\n⚠️  MongoDB connection failed (offline or not installed).');
    console.log('⚠️  Falling back to Local JSON Database storage persistence at server/data.json.\n');
  }
};

connectDB();

app.get('/', (req, res) => {
  res.json({
    status: "online",
    message: "Welcome to the Matrik Backend API Server",
    databaseConnected: dbConnected,
    fallbackDatabase: !dbConnected
  });
});

// Helper functions to read/write JSON file fallback database
const readJsonDB = () => {
  try {
    if (fs.existsSync(backupFilePath)) {
      const content = fs.readFileSync(backupFilePath, 'utf-8');
      return JSON.parse(content);
    }
  } catch (err) {
    console.error('Error reading JSON DB file:', err);
  }
  return { users: [], courses: [], mentors: [], mentorships: [], reviews: [] };
};

const writeJsonDB = (data) => {
  try {
    fs.writeFileSync(backupFilePath, JSON.stringify(data, null, 2), 'utf-8');
  } catch (err) {
    console.error('Error writing to JSON DB file:', err);
  }
};

const getMentorsList = (db = null) => {
  if (db && db.mentors) {
    return db.mentors;
  }
  return [
    {
      id: 'mentor-1',
      name: 'Sarah Jenkins',
      title: 'Senior Full Stack Mentor',
      role: 'Staff Engineer at Microsoft',
      company: 'Microsoft',
      avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=200',
      rating: 4.95,
      skills: ['React', 'Node.js', 'System Design', 'Figma'],
      monthlyRate: '$149/mo',
      experience: '8+ years of Web Dev. Passionate about structuring clean architectures.'
    },
    {
      id: 'mentor-2',
      name: 'Alex Rivera',
      title: 'Senior Cloud Engineer & Architect',
      role: 'Senior Cloud Architect at Google',
      company: 'Google',
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=200',
      rating: 4.88,
      skills: ['AWS', 'Docker', 'Go', 'Kubernetes'],
      monthlyRate: '$169/mo',
      experience: 'Cloud expert specializing in containerization and autoscaling infrastructures.'
    },
    {
      id: 'mentor-3',
      name: 'Elena Rostova',
      title: 'UI/UX Design Lead',
      role: 'UI/UX Design Lead at Spotify',
      company: 'Spotify',
      avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&q=80&w=200',
      rating: 5.0,
      skills: ['Figma', 'Interactive Design', 'CSS Variables', 'Animation'],
      monthlyRate: '$189/mo',
      experience: 'Figma wizard. Design system architecture consultant for Spotify Apps.'
    },
    {
      id: 'mentor_1',
      name: 'Arjun Sharma',
      title: 'Full Stack Mentor',
      role: 'Full Stack Mentor',
      company: 'Freelance',
      avatar: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&q=80&w=200',
      rating: 4.8,
      skills: ['React', 'Node.js', 'MongoDB', 'CSS'],
      monthlyRate: '$149/mo',
      experience: 'Full Stack expert and educator.',
      tagline: 'Full Stack Mentor',
      students: ['user-1'],
      earnings: [],
      reviews: []
    }
  ];
};

const getTutorsList = () => {
  return [
    {
      id: 'tutor_1',
      name: 'David Miller',
      title: 'Senior React Developer & Staff Engineer',
      role: 'Staff Engineer at Vercel',
      avatar: 'https://images.unsplash.com/photo-1579038773867-044c48829161?auto=format&fit=crop&q=80&w=200',
      rating: 4.9,
      skills: ['React', 'Next.js', 'Node.js', 'Vite', 'Performance Optimization'],
      experience: 'Staff Engineer at Vercel. Creator of multiple React performance libraries.'
    },
    {
      id: 'tutor_2',
      name: 'Sophia Chen',
      title: 'Principal Systems Architect',
      role: 'Principal Architect at Netflix',
      avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=200',
      rating: 5.0,
      skills: ['System Design', 'Redis', 'Kafka', 'Microservices', 'Distributed Systems'],
      experience: 'Principal Systems Architect at Netflix. Led migration of backend services to microservices.'
    }
  ];
};

const findMentor = async (id) => {
  const mentors = getMentorsList();
  let mentor = mentors.find(m => m.id === id);

  if (!mentor) {
    let userProfile = null;
    if (dbConnected) {
      userProfile = await User.findById(id);
    } else {
      const db = readJsonDB();
      userProfile = db.users.find(u => u._id === id);
    }

    if (userProfile) {
      if (userProfile.email === 'arjun@matrik.com') {
        mentor = mentors.find(m => m.id === 'mentor_1');
      } else if (userProfile.email === 'sarah@matrik.com') {
        mentor = mentors.find(m => m.id === 'mentor-1');
      } else if (userProfile.email === 'alex@matrik.com') {
        mentor = mentors.find(m => m.id === 'mentor-2');
      } else if (userProfile.email === 'elena@matrik.com') {
        mentor = mentors.find(m => m.id === 'mentor-3');
      } else {
        mentor = {
          id: userProfile._id,
          name: userProfile.name,
          title: 'Industry Expert Advisor',
          role: 'Expert Advisor at Matrik',
          company: 'Industry Partner',
          avatar: userProfile.avatar || 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&q=80&w=200',
          rating: 4.8,
          skills: ['System Design', 'Web Architecture', 'CSS Variables'],
          experience: 'Industry Expert advisor and codebase reviewer.'
        };
      }
    }
  }
  return mentor;
};

const findTutor = async (id) => {
  const tutors = getTutorsList();
  let tutor = tutors.find(t => t.id === id);

  if (!tutor) {
    let userProfile = null;
    if (dbConnected) {
      userProfile = await User.findById(id);
    } else {
      const db = readJsonDB();
      userProfile = db.users.find(u => u._id === id);
    }

    if (userProfile) {
      if (userProfile.email === 'david@matrik.com') {
        tutor = { ...tutors.find(t => t.id === 'tutor_1'), mentorStatus: 'Approved' };
      } else if (userProfile.email === 'sophia@matrik.com') {
        tutor = { ...tutors.find(t => t.id === 'tutor_2'), mentorStatus: 'Approved' };
      } else {
        const app = userProfile.mentorApplication || {};
        tutor = {
          id: userProfile._id,
          name: userProfile.name,
          title: app.title || 'Matrik Certified Tutor',
          role: app.title ? `${app.title} at ${app.company || 'Industry Partner'}` : 'Tutor at Matrik',
          avatar: userProfile.avatar || 'https://images.unsplash.com/photo-1579038773867-044c48829161?auto=format&fit=crop&q=80&w=200',
          rating: 4.8,
          skills: app.skills || ['React', 'Node.js', 'CSS Variables'],
          experience: app.experience || 'Certified educator guiding students on course modules.',
          mentorStatus: userProfile.mentorStatus || 'Not Applied'
        };
      }
    }
  }
  return tutor;
};

// -------------------------------------------------------------
// 1. Authentication Routes
// -------------------------------------------------------------

app.post('/api/auth/login', async (req, res) => {
  const { email, password, role } = req.body;
  
  if (dbConnected) {
    try {
      let user = await User.findOne({ email });
      if (!user) {
        return res.status(404).json({ success: false, error: 'Profile not found. Please create an account.' });
      }
      if (role && user.role !== role) {
        return res.status(400).json({ success: false, error: 'Incorrect role selected. Please select your registered role or register for this role.' });
      }
      return res.json({ success: true, user });
    } catch (err) {
      return res.status(500).json({ success: false, error: err.message });
    }
  } else {
    // JSON Fallback logic
    const db = readJsonDB();
    let user = db.users.find(u => u.email === email);
    if (!user) {
      return res.status(404).json({ success: false, error: 'Profile not found. Please create an account.' });
    }
    if (role && user.role !== role) {
      return res.status(400).json({ success: false, error: 'Incorrect role selected. Please select your registered role or register for this role.' });
    }
    return res.json({ success: true, user });
  }
});

app.post('/api/auth/signup', async (req, res) => {
  const { name, email, password, role } = req.body;
  const targetRole = role || 'Student';
  
  if (dbConnected) {
    try {
      let user = await User.findOne({ email });
      if (user) {
        if (user.role === targetRole) {
          return res.status(400).json({ success: false, error: 'Account already exists for this role. Please Sign In.' });
        }
        // Update user role to register in another role
        user.role = targetRole;
        await user.save();
        return res.json({ success: true, user });
      }
      user = await User.create({
        name: name || email.split('@')[0].replace('.', ' '),
        email,
        role: targetRole,
        walletBalance: 120.00,
        theme: 'dark'
      });
      return res.json({ success: true, user });
    } catch (err) {
      return res.status(500).json({ success: false, error: err.message });
    }
  } else {
    const db = readJsonDB();
    let user = db.users.find(u => u.email === email);
    if (user) {
      if (user.role === targetRole) {
        return res.status(400).json({ success: false, error: 'Account already exists for this role. Please Sign In.' });
      }
      // Update user role to register in another role
      user.role = targetRole;
      writeJsonDB(db);
      return res.json({ success: true, user });
    }
    user = {
      _id: `user-${Date.now()}`,
      name: name || email.split('@')[0].replace('.', ' '),
      email,
      role: targetRole,
      walletBalance: 120.00,
      subscriptionStatus: 'Premium',
      theme: 'dark',
      trials: []
    };
    db.users.push(user);
    writeJsonDB(db);
    return res.json({ success: true, user });
  }
});

app.get('/api/auth/profile/:userId', async (req, res) => {
  const { userId } = req.params;
  
  if (dbConnected) {
    try {
      const user = await User.findById(userId);
      if (!user) return res.status(404).json({ error: 'User not found' });
      return res.json({ user });
    } catch (err) {
      return res.status(500).json({ error: err.message });
    }
  } else {
    const db = readJsonDB();
    const user = db.users.find(u => u._id === userId);
    if (!user) return res.status(404).json({ error: 'User not found' });
    return res.json({ user });
  }
});

app.post('/api/auth/theme', async (req, res) => {
  const { userId, theme } = req.body;
  
  if (dbConnected) {
    try {
      const user = await User.findByIdAndUpdate(userId, { theme }, { new: true });
      return res.json({ success: true, theme: user?.theme || 'dark' });
    } catch (err) {
      return res.status(500).json({ error: err.message });
    }
  } else {
    const db = readJsonDB();
    const user = db.users.find(u => u._id === userId);
    if (user) {
      user.theme = theme;
      writeJsonDB(db);
    }
    return res.json({ success: true, theme });
  }
});

// -------------------------------------------------------------
// 2. Course & Trial Routes
// -------------------------------------------------------------

app.get('/api/courses', async (req, res) => {
  if (dbConnected) {
    try {
      const courses = await Course.find();
      return res.json({ courses });
    } catch (err) {
      return res.status(500).json({ error: err.message });
    }
  } else {
    const db = readJsonDB();
    return res.json({ courses: db.courses });
  }
});

app.get('/api/mentors', async (req, res) => {
  if (dbConnected) {
    try {
      const mentors = await User.find({ role: { $in: ['Tutor', 'Project Mentor'] } });
      return res.json({ success: true, mentors });
    } catch (err) {
      return res.status(500).json({ success: false, error: err.message });
    }
  } else {
    const db = readJsonDB();
    const mentors = db.users.filter(u => u.role === 'Tutor' || u.role === 'Project Mentor');
    return res.json({ success: true, mentors });
  }
});

app.post('/api/courses/trial', async (req, res) => {
  const { userId, courseId } = req.body;
  
  if (dbConnected) {
    try {
      const user = await User.findById(userId);
      if (!user) return res.status(404).json({ error: 'User not found' });
      
      const alreadyHasTrial = user.trials.some(t => t.courseId === courseId);
      if (!alreadyHasTrial) {
        user.trials.push({ courseId, startDate: new Date() });
        await user.save();
      }
      return res.json({ success: true, trials: user.trials });
    } catch (err) {
      return res.status(500).json({ error: err.message });
    }
  } else {
    const db = readJsonDB();
    const user = db.users.find(u => u._id === userId);
    if (!user) return res.status(404).json({ error: 'User not found' });
    
    if (!user.trials) user.trials = [];
    const alreadyHasTrial = user.trials.some(t => t.courseId === courseId);
    if (!alreadyHasTrial) {
      user.trials.push({ courseId, startDate: new Date().toISOString() });
      writeJsonDB(db);
    }
    return res.json({ success: true, trials: user.trials });
  }
});

// -------------------------------------------------------------
// 3. Mentorship Workspace Routes (Multi-Project)
// -------------------------------------------------------------

app.get('/api/mentorship/:userId', async (req, res) => {
  const { userId } = req.params;
  
  if (dbConnected) {
    try {
      const user = await User.findById(userId);
      let mentorships = [];
      if (user && user.role === 'Project Mentor') {
        mentorships = await Mentorship.find({ 'mentor.id': userId });
      } else {
        mentorships = await Mentorship.find({ studentId: userId });
      }
      return res.json({ mentorships });
    } catch (err) {
      return res.status(500).json({ error: err.message });
    }
  } else {
    const db = readJsonDB();
    const user = db.users.find(u => u._id === userId);
    let mentorships = [];
    if (user && user.role === 'Project Mentor') {
      mentorships = db.mentorships.filter(m => m.mentor && (m.mentor.id === userId || m.mentor.name === user.name));
    } else {
      mentorships = db.mentorships.filter(m => m.studentId === userId);
    }
    return res.json({ mentorships });
  }
});

app.post('/api/mentorship/subscribe', async (req, res) => {
  const { userId, mentor, projectTitle, projectDescription } = req.body;
  
  const initialMilestones = [
    { text: 'Define project scope and data model architecture', status: 'done' },
    { text: 'Initialize repository and setup core layout & style system', status: 'done' },
    { text: 'Build page routing & mockup dashboards', status: 'progress' },
    { text: 'Implement live socket-based mock chat and booking portals', status: 'todo' },
    { text: 'Set up Express API mock calls & local database syncing', status: 'todo' }
  ];

  const initialChat = [
    { sender: 'mentor', text: `Hey! I am excited to guide you on ${projectTitle}. Let's get started.`, time: '10:00 AM' }
  ];

  if (dbConnected) {
    try {
      const user = await User.findById(userId);
      if (!user) return res.status(404).json({ error: 'User not found' });
      
      const rateNumber = parseFloat(mentor.monthlyRate.replace('$', '').split('/')[0]);
      if (user.walletBalance < rateNumber) {
        return res.status(400).json({ error: 'Insufficient wallet balance to subscribe.' });
      }
      
      user.walletBalance -= rateNumber;
      await user.save();

      const newMentorship = await Mentorship.create({
        studentId: userId,
        mentor,
        projectTitle,
        projectDescription,
        progress: 40,
        milestones: initialMilestones,
        chat: initialChat
      });

      return res.json({ success: true, mentorship: newMentorship, walletBalance: user.walletBalance });
    } catch (err) {
      return res.status(500).json({ error: err.message });
    }
  } else {
    const db = readJsonDB();
    const user = db.users.find(u => u._id === userId);
    if (!user) return res.status(404).json({ error: 'User not found' });
    
    const rateNumber = parseFloat(mentor.monthlyRate.replace('$', '').split('/')[0]);
    if (user.walletBalance < rateNumber) {
      return res.status(400).json({ error: 'Insufficient wallet balance to subscribe.' });
    }
    
    user.walletBalance -= rateNumber;

    const newMentorship = {
      _id: `mship-${Date.now()}`,
      studentId: userId,
      mentor,
      projectTitle,
      projectDescription,
      progress: 40,
      milestones: initialMilestones.map((m, i) => ({ ...m, _id: `m-${i + 1}-${Date.now()}` })),
      chat: initialChat
    };

    db.mentorships.push(newMentorship);
    writeJsonDB(db);
    
    return res.json({ success: true, mentorship: newMentorship, walletBalance: user.walletBalance });
  }
});

app.post('/api/mentorship/kanban', async (req, res) => {
  const { mentorshipId, taskId, status } = req.body;
  
  if (dbConnected) {
    try {
      const mentorship = await Mentorship.findById(mentorshipId);
      if (!mentorship) return res.status(404).json({ error: 'Mentorship workspace not found' });
      
      const task = mentorship.milestones.id(taskId);
      if (task) {
        task.status = status;
        
        // Recalculate progress
        const doneCount = mentorship.milestones.filter(m => m.status === 'done').length;
        mentorship.progress = Math.round((doneCount / mentorship.milestones.length) * 100);
        
        await mentorship.save();
      }
      return res.json({ success: true, mentorship });
    } catch (err) {
      return res.status(500).json({ error: err.message });
    }
  } else {
    const db = readJsonDB();
    const mentorship = db.mentorships.find(m => m._id === mentorshipId);
    if (!mentorship) return res.status(404).json({ error: 'Mentorship workspace not found' });
    
    const task = mentorship.milestones.find(m => m._id === taskId);
    if (task) {
      task.status = status;
      
      const doneCount = mentorship.milestones.filter(m => m.status === 'done').length;
      mentorship.progress = Math.round((doneCount / mentorship.milestones.length) * 100);
      
      writeJsonDB(db);
    }
    return res.json({ success: true, mentorship });
  }
});

app.post('/api/mentorship/chat', async (req, res) => {
  const { mentorshipId, sender, text } = req.body;
  
  if (dbConnected) {
    try {
      const mentorship = await Mentorship.findById(mentorshipId);
      if (!mentorship) return res.status(404).json({ error: 'Mentorship workspace not found' });
      
      const newMsg = { sender, text, time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) };
      mentorship.chat.push(newMsg);
      await mentorship.save();
      
      return res.json({ success: true, chat: mentorship.chat });
    } catch (err) {
      return res.status(500).json({ error: err.message });
    }
  } else {
    const db = readJsonDB();
    const mentorship = db.mentorships.find(m => m._id === mentorshipId);
    if (!mentorship) return res.status(404).json({ error: 'Mentorship workspace not found' });
    
    const newMsg = {
      _id: `msg-${Date.now()}`,
      sender,
      text,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };
    
    if (!mentorship.chat) mentorship.chat = [];
    mentorship.chat.push(newMsg);
    writeJsonDB(db);
    
    return res.json({ success: true, chat: mentorship.chat });
  }
});

app.post('/api/mentorship/task/add', async (req, res) => {
  const { mentorshipId, text } = req.body;
  
  if (dbConnected) {
    try {
      const mentorship = await Mentorship.findById(mentorshipId);
      if (!mentorship) return res.status(404).json({ error: 'Mentorship workspace not found' });
      
      mentorship.milestones.push({ text, status: 'todo' });
      
      // Recalculate progress
      const doneCount = mentorship.milestones.filter(m => m.status === 'done').length;
      mentorship.progress = Math.round((doneCount / mentorship.milestones.length) * 100);
      
      await mentorship.save();
      return res.json({ success: true, mentorship });
    } catch (err) {
      return res.status(500).json({ error: err.message });
    }
  } else {
    const db = readJsonDB();
    const mentorship = db.mentorships.find(m => m._id === mentorshipId);
    if (!mentorship) return res.status(404).json({ error: 'Mentorship workspace not found' });
    
    const newTask = {
      _id: `m-${Date.now()}`,
      text,
      status: 'todo'
    };
    mentorship.milestones.push(newTask);
    
    const doneCount = mentorship.milestones.filter(m => m.status === 'done').length;
    mentorship.progress = Math.round((doneCount / mentorship.milestones.length) * 100);
    
  }
});

app.post('/api/mentorship/:id/book-meeting', async (req, res) => {
  const { id } = req.params;
  const { date, time, topic } = req.body;
  
  const newMeeting = {
    id: `meet-${Date.now()}`,
    date,
    time,
    topic,
    status: 'Scheduled',
    joined: false
  };

  if (dbConnected) {
    try {
      const mentorship = await Mentorship.findById(id);
      if (!mentorship) return res.status(404).json({ error: 'Mentorship not found' });
      if (!mentorship.meetings) mentorship.meetings = [];
      mentorship.meetings.push(newMeeting);
      await mentorship.save();
      return res.json({ success: true, meetings: mentorship.meetings });
    } catch (err) {
      return res.status(500).json({ error: err.message });
    }
  } else {
    const db = readJsonDB();
    const mentorship = db.mentorships.find(m => m._id === id);
    if (!mentorship) return res.status(404).json({ error: 'Mentorship not found' });
    if (!mentorship.meetings) mentorship.meetings = [];
    mentorship.meetings.push(newMeeting);
    writeJsonDB(db);
    return res.json({ success: true, meetings: mentorship.meetings });
  }
});

// -------------------------------------------------------------
// 4. Project Showcase & Review Requests Routes
// -------------------------------------------------------------

app.get('/api/reviews/:userId', async (req, res) => {
  const { userId } = req.params;
  
  if (dbConnected) {
    try {
      const reviews = await ReviewRequest.find({ studentId: userId });
      return res.json({ reviews });
    } catch (err) {
      return res.status(500).json({ error: err.message });
    }
  } else {
    const db = readJsonDB();
    const reviews = db.reviews.filter(r => r.studentId === userId);
    return res.json({ reviews });
  }
});

app.post('/api/reviews/request', async (req, res) => {
  const { userId, projectTitle, requestedMentor, company, avatar, reviewMessage } = req.body;
  
  if (dbConnected) {
    try {
      const user = await User.findById(userId);
      if (!user) return res.status(404).json({ error: 'User not found' });
      
      if (user.walletBalance < 49) {
        return res.status(400).json({ error: 'Insufficient balance to request $49 project review.' });
      }
      
      user.walletBalance -= 49;
      await user.save();

      const newRequest = await ReviewRequest.create({
        studentId: userId,
        projectTitle,
        requestedMentor,
        company,
        avatar,
        status: 'Pending Review',
        requestDate: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
        reviewMessage,
        feedback: null
      });

      return res.json({ success: true, review: newRequest, walletBalance: user.walletBalance });
    } catch (err) {
      return res.status(500).json({ error: err.message });
    }
  } else {
    const db = readJsonDB();
    const user = db.users.find(u => u._id === userId);
    if (!user) return res.status(404).json({ error: 'User not found' });
    
    if (user.walletBalance < 49) {
      return res.status(400).json({ error: 'Insufficient balance to request $49 project review.' });
    }
    
    user.walletBalance -= 49;

    const newRequest = {
      _id: `rev-${Date.now()}`,
      studentId: userId,
      projectTitle,
      requestedMentor,
      company,
      avatar,
      status: 'Pending Review',
      requestDate: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
      reviewMessage,
      feedback: null
    };

    db.reviews.unshift(newRequest);
    writeJsonDB(db);

    return res.json({ success: true, review: newRequest, walletBalance: user.walletBalance });
  }
});

// -------------------------------------------------------------
// 5. Mentor Dashboard Routes
// -------------------------------------------------------------

app.get('/api/mentor/:id', async (req, res) => {
  const { id } = req.params;
  
  const mentors = getMentorsList();
  let mentor = mentors.find(m => m.id === id);

  // Fallback: If not in static list, load user profile dynamically
  let userProfile = null;
  if (!mentor) {
    if (dbConnected) {
      userProfile = await User.findById(id);
    } else {
      const db = readJsonDB();
      userProfile = db.users.find(u => u._id === id);
    }

    if (userProfile) {
      if (userProfile.email === 'arjun@matrik.com') {
        mentor = mentors.find(m => m.id === 'mentor_1');
      } else if (userProfile.email === 'sarah@matrik.com') {
        mentor = mentors.find(m => m.id === 'mentor-1');
      } else if (userProfile.email === 'alex@matrik.com') {
        mentor = mentors.find(m => m.id === 'mentor-2');
      } else if (userProfile.email === 'elena@matrik.com') {
        mentor = mentors.find(m => m.id === 'mentor-3');
      } else {
        mentor = {
          id: userProfile._id,
          name: userProfile.name,
          title: 'Industry Expert Advisor',
          role: 'Expert Advisor at Matrik',
          company: 'Industry Partner',
          avatar: userProfile.avatar || 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&q=80&w=200',
          rating: 4.8,
          skills: ['System Design', 'Web Architecture', 'CSS Variables'],
          experience: 'Industry Expert advisor and codebase reviewer.'
        };
      }
    }
  }

  if (!mentor) {
    return res.status(404).json({ success: false, error: 'Mentor profile not found' });
  }

  if (dbConnected) {
    try {
      const activeStudentsCount = await Mentorship.countDocuments({ 'mentor.id': mentor.id });
      const pendingReviewsCount = await ReviewRequest.countDocuments({ requestedMentor: mentor.name, status: 'Pending Review' });
      
      const activeMentorships = await Mentorship.find({ 'mentor.id': mentor.id });
      let totalEarnings = 0;
      activeMentorships.forEach(m => {
        const rate = parseFloat(m.mentor.monthlyRate.replace('$', '').split('/')[0]) || 0;
        totalEarnings += rate;
      });

      const completedReviews = await ReviewRequest.find({ requestedMentor: mentor.name, status: 'Reviewed' });
      totalEarnings += completedReviews.length * 49;

      return res.json({
        success: true,
        data: {
          ...mentor,
          stats: {
            activeStudents: activeStudentsCount,
            totalEarnings: totalEarnings,
            pendingReviews: pendingReviewsCount,
            avgRating: mentor.rating
          }
        }
      });
    } catch (err) {
      return res.status(500).json({ success: false, error: err.message });
    }
  } else {
    const db = readJsonDB();
    const activeMentorships = db.mentorships.filter(m => m.mentor.id === mentor.id);
    const activeStudentsCount = activeMentorships.length;
    
    const pendingReviewsCount = db.reviews.filter(r => r.requestedMentor === mentor.name && r.status === 'Pending Review').length;
    
    let totalEarnings = 0;
    activeMentorships.forEach(m => {
      const rate = parseFloat(m.mentor.monthlyRate.replace('$', '').split('/')[0]) || 0;
      totalEarnings += rate;
    });
    
    const completedReviews = db.reviews.filter(r => r.requestedMentor === mentor.name && r.status === 'Reviewed');
    totalEarnings += completedReviews.length * 49;

    return res.json({
      success: true,
      data: {
        ...mentor,
        stats: {
          activeStudents: activeStudentsCount,
          totalEarnings: totalEarnings,
          pendingReviews: pendingReviewsCount,
          avgRating: mentor.rating
        }
      }
    });
  }
});

app.get('/api/mentor/:id/students', async (req, res) => {
  const { id } = req.params;
  const mentor = await findMentor(id);
  if (!mentor) {
    return res.status(404).json({ success: false, error: 'Mentor not found' });
  }
  const resolvedId = mentor.id;
  
  if (dbConnected) {
    try {
      const mentorships = await Mentorship.find({ 'mentor.id': resolvedId }).populate('studentId');
      const students = mentorships.map(m => {
        const student = m.studentId;
        const hasTrial = student?.trials?.length > 0;
        return {
          id: student?._id || `student-${m._id}`,
          avatar: student?.avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=100',
          name: student?.name || 'Unknown Student',
          projectName: m.projectTitle,
          projectDescription: m.projectDescription,
          progress: m.progress,
          trialStatus: hasTrial ? 'Active' : 'Expired',
          lastActive: m.updatedAt ? new Date(m.updatedAt).toLocaleDateString() : 'Today',
          mentorshipId: m._id
        };
      });
      return res.json({ success: true, data: students });
    } catch (err) {
      return res.status(500).json({ success: false, error: err.message });
    }
  } else {
    const db = readJsonDB();
    const mentorships = db.mentorships.filter(m => m.mentor.id === resolvedId);
    const students = mentorships.map(m => {
      const student = db.users.find(u => u._id === m.studentId);
      const hasTrial = student?.trials?.length > 0;
      return {
        id: m.studentId,
        avatar: student?.avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=100',
        name: student?.name || 'Prince Yadav',
        projectName: m.projectTitle,
        projectDescription: m.projectDescription,
        progress: m.progress,
        trialStatus: hasTrial ? 'Active' : 'Expired',
        lastActive: 'Today',
        mentorshipId: m._id
      };
    });
    return res.json({ success: true, data: students });
  }
});

app.get('/api/mentor/:id/earnings', async (req, res) => {
  const { id } = req.params;
  const mentor = await findMentor(id);
  if (!mentor) {
    return res.status(404).json({ success: false, error: 'Mentor not found' });
  }
  const resolvedId = mentor.id;

  const compileTransactions = (mentorships, reviews, users) => {
    const history = [];
    
    mentorships.forEach(m => {
      const rate = parseFloat(m.mentor.monthlyRate.replace('$', '').split('/')[0]) || 0;
      const student = users.find(u => u._id === m.studentId || u._id?.toString() === m.studentId?.toString());
      history.push({
        type: 'Subscription',
        studentName: student?.name || 'Prince Yadav',
        projectName: m.projectTitle,
        amount: rate,
        date: m.createdAt ? new Date(m.createdAt).toLocaleDateString() : 'June 18, 2026'
      });
    });

    const completedReviews = reviews.filter(r => r.requestedMentor === mentor.name && r.status === 'Reviewed');
    completedReviews.forEach(r => {
      const student = users.find(u => u._id === r.studentId || u._id?.toString() === r.studentId?.toString());
      history.push({
        type: 'Review Critique',
        studentName: student?.name || 'Prince Yadav',
        projectName: r.projectTitle,
        amount: 49,
        date: r.updatedAt ? new Date(r.updatedAt).toLocaleDateString() : 'June 16, 2026'
      });
    });

    return history;
  };

  if (dbConnected) {
    try {
      const mentorships = await Mentorship.find({ 'mentor.id': resolvedId });
      const reviews = await ReviewRequest.find({ requestedMentor: mentor.name });
      const users = await User.find();
      const history = compileTransactions(mentorships, reviews, users);
      const totalEarned = history.reduce((sum, item) => sum + item.amount, 0);

      return res.json({
        success: true,
        data: {
          totalEarned,
          history,
          chartData: [
            { week: 'Week 1', amount: totalEarned * 0.15 },
            { week: 'Week 2', amount: totalEarned * 0.35 },
            { week: 'Week 3', amount: totalEarned * 0.20 },
            { week: 'Week 4', amount: totalEarned * 0.30 }
          ]
        }
      });
    } catch (err) {
      return res.status(500).json({ success: false, error: err.message });
    }
  } else {
    const db = readJsonDB();
    const mentorships = db.mentorships.filter(m => m.mentor.id === resolvedId);
    const history = compileTransactions(mentorships, db.reviews, db.users);
    const totalEarned = history.reduce((sum, item) => sum + item.amount, 0);
    
    return res.json({
      success: true,
      data: {
        totalEarned,
        history,
        chartData: [
          { week: 'Week 1', amount: totalEarned * 0.15 },
          { week: 'Week 2', amount: totalEarned * 0.35 },
          { week: 'Week 3', amount: totalEarned * 0.20 },
          { week: 'Week 4', amount: totalEarned * 0.30 }
        ]
      }
    });
  }
});

app.put('/api/mentor/:id/review/:reviewId', async (req, res) => {
  const { id, reviewId } = req.params;
  const { rating, comments } = req.body;
  const mentor = await findMentor(id);
  if (!mentor) {
    return res.status(404).json({ success: false, error: 'Mentor not found' });
  }

  const feedbackData = {
    reviewer: mentor.name,
    date: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
    rating: parseInt(rating) || 5,
    comments
  };

  if (dbConnected) {
    try {
      const review = await ReviewRequest.findById(reviewId);
      if (!review) {
        return res.status(404).json({ success: false, error: 'Review request not found' });
      }
      review.status = 'Reviewed';
      review.feedback = feedbackData;
      await review.save();
      return res.json({ success: true, data: review });
    } catch (err) {
      return res.status(500).json({ success: false, error: err.message });
    }
  } else {
    const db = readJsonDB();
    const review = db.reviews.find(r => r._id === reviewId);
    if (!review) {
      return res.status(404).json({ success: false, error: 'Review request not found' });
    }
    review.status = 'Reviewed';
    review.feedback = feedbackData;
    writeJsonDB(db);
    return res.json({ success: true, data: review });
  }
});

app.get('/api/mentor/:id/messages', async (req, res) => {
  const { id } = req.params;
  const mentor = await findMentor(id);
  if (!mentor) {
    return res.status(404).json({ success: false, error: 'Mentor not found' });
  }
  const resolvedId = mentor.id;
  
  if (dbConnected) {
    try {
      const mentorships = await Mentorship.find({ 'mentor.id': resolvedId }).populate('studentId');
      const threads = mentorships.map(m => {
        const student = m.studentId;
        const lastMsg = m.chat?.length > 0 ? m.chat[m.chat.length - 1] : null;
        return {
          mentorshipId: m._id,
          student: {
            id: student?._id || m.studentId,
            name: student?.name || 'Prince Yadav',
            avatar: student?.avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=100'
          },
          lastMessage: lastMsg ? lastMsg.text : 'No messages yet',
          timestamp: lastMsg ? lastMsg.time : '',
          chat: m.chat || []
        };
      });
      return res.json({ success: true, data: threads });
    } catch (err) {
      return res.status(500).json({ success: false, error: err.message });
    }
  } else {
    const db = readJsonDB();
    const mentorships = db.mentorships.filter(m => m.mentor.id === resolvedId);
    const threads = mentorships.map(m => {
      const student = db.users.find(u => u._id === m.studentId);
      const lastMsg = m.chat?.length > 0 ? m.chat[m.chat.length - 1] : null;
      return {
        mentorshipId: m._id,
        student: {
          id: m.studentId,
          name: student?.name || 'Prince Yadav',
          avatar: student?.avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=100'
        },
        lastMessage: lastMsg ? lastMsg.text : 'No messages yet',
        timestamp: lastMsg ? lastMsg.time : '',
        chat: m.chat || []
      };
    });
    return res.json({ success: true, data: threads });
  }
});

app.post('/api/mentor/:id/messages', async (req, res) => {
  const { id } = req.params;
  const { mentorshipId, text } = req.body;
  
  if (dbConnected) {
    try {
      const mentorship = await Mentorship.findById(mentorshipId);
      if (!mentorship) {
        return res.status(404).json({ success: false, error: 'Mentorship workspace not found' });
      }
      
      const newMsg = {
        sender: 'mentor',
        text,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      
      mentorship.chat.push(newMsg);
      await mentorship.save();
      return res.json({ success: true, data: mentorship.chat });
    } catch (err) {
      return res.status(500).json({ success: false, error: err.message });
    }
  } else {
    const db = readJsonDB();
    const mentorship = db.mentorships.find(m => m._id === mentorshipId);
    if (!mentorship) {
      return res.status(404).json({ success: false, error: 'Mentorship workspace not found' });
    }
    
    const newMsg = {
      _id: `msg-${Date.now()}`,
      sender: 'mentor',
      text,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };
    
    if (!mentorship.chat) mentorship.chat = [];
    mentorship.chat.push(newMsg);
    writeJsonDB(db);
    return res.json({ success: true, data: mentorship.chat });
  }
});


// -------------------------------------------------------------
// 4. Tutor Dashboard Routes
// -------------------------------------------------------------

app.get('/api/tutor/:id', async (req, res) => {
  const { id } = req.params;
  const tutor = await findTutor(id);

  if (!tutor) {
    return res.status(404).json({ success: false, error: 'Tutor profile not found' });
  }

  if (dbConnected) {
    try {
      const courses = await Course.find({ instructor: tutor.name });
      const coursesCount = courses.length;
      const totalStudents = courses.reduce((sum, c) => sum + (c.studentsCount || 0), 0);
      
      const pendingDoubts = await Doubt.countDocuments({ tutorName: tutor.name, status: 'Unresolved' });
      const avgRating = coursesCount > 0 ? (courses.reduce((sum, c) => sum + (c.rating || 0), 0) / coursesCount).toFixed(1) : tutor.rating;

      // Mock earnings: $49 per enrolled student
      const totalEarnings = totalStudents * 49;

      return res.json({
        success: true,
        data: {
          ...tutor,
          stats: {
            coursesCount,
            totalStudents,
            pendingDoubts,
            avgRating,
            totalEarnings
          }
        }
      });
    } catch (err) {
      return res.status(500).json({ success: false, error: err.message });
    }
  } else {
    // JSON database fallback
    const db = readJsonDB();
    const courses = db.courses.filter(c => c.instructor === tutor.name);
    const coursesCount = courses.length;
    const totalStudents = courses.reduce((sum, c) => sum + (c.studentsCount || 0), 0);

    const doubtsList = db.doubts || [];
    const pendingDoubts = doubtsList.filter(d => d.tutorName === tutor.name && d.status === 'Unresolved').length;
    const avgRating = coursesCount > 0 ? (courses.reduce((sum, c) => sum + (c.rating || 0), 0) / coursesCount).toFixed(1) : tutor.rating;
    const totalEarnings = totalStudents * 49;

    return res.json({
      success: true,
      data: {
        ...tutor,
        stats: {
          coursesCount,
          totalStudents,
          pendingDoubts,
          avgRating,
          totalEarnings
        }
      }
    });
  }
});

app.get('/api/tutor/:id/courses', async (req, res) => {
  const { id } = req.params;
  const tutor = await findTutor(id);
  if (!tutor) {
    return res.status(404).json({ success: false, error: 'Tutor not found' });
  }

  if (dbConnected) {
    try {
      const courses = await Course.find({ instructor: tutor.name });
      return res.json({ success: true, data: courses });
    } catch (err) {
      return res.status(500).json({ success: false, error: err.message });
    }
  } else {
    const db = readJsonDB();
    const courses = db.courses.filter(c => c.instructor === tutor.name);
    return res.json({ success: true, data: courses });
  }
});

app.get('/api/tutor/:id/earnings', async (req, res) => {
  const { id } = req.params;
  const tutor = await findTutor(id);
  if (!tutor) {
    return res.status(404).json({ success: false, error: 'Tutor not found' });
  }

  if (dbConnected) {
    try {
      const courses = await Course.find({ instructor: tutor.name });
      const totalStudents = courses.reduce((sum, c) => sum + (c.studentsCount || 0), 0);
      const totalEarned = totalStudents * 49;

      // Mock some transactions
      const history = courses.flatMap(c => {
        return [
          {
            type: 'Course Purchase',
            studentName: 'Prince Yadav',
            projectName: c.title,
            amount: 49,
            date: 'June 18, 2026'
          },
          {
            type: 'Course Purchase',
            studentName: 'Aarav Mehta',
            projectName: c.title,
            amount: 49,
            date: 'June 17, 2026'
          },
          {
            type: 'Course Purchase',
            studentName: 'Diya Sharma',
            projectName: c.title,
            amount: 49,
            date: 'June 15, 2026'
          }
        ];
      });

      return res.json({
        success: true,
        data: {
          totalEarned,
          history,
          chartData: [
            { week: 'Week 1', amount: totalEarned * 0.15 },
            { week: 'Week 2', amount: totalEarned * 0.35 },
            { week: 'Week 3', amount: totalEarned * 0.20 },
            { week: 'Week 4', amount: totalEarned * 0.30 }
          ]
        }
      });
    } catch (err) {
      return res.status(500).json({ success: false, error: err.message });
    }
  } else {
    const db = readJsonDB();
    const courses = db.courses.filter(c => c.instructor === tutor.name);
    const totalStudents = courses.reduce((sum, c) => sum + (c.studentsCount || 0), 0);
    const totalEarned = totalStudents * 49;

    const history = courses.flatMap(c => {
      return [
        {
          type: 'Course Purchase',
          studentName: 'Prince Yadav',
          projectName: c.title,
          amount: 49,
          date: 'June 18, 2026'
        },
        {
          type: 'Course Purchase',
          studentName: 'Aarav Mehta',
          projectName: c.title,
          amount: 49,
          date: 'June 17, 2026'
        },
        {
          type: 'Course Purchase',
          studentName: 'Diya Sharma',
          projectName: c.title,
          amount: 49,
          date: 'June 15, 2026'
        }
      ];
    });

    return res.json({
      success: true,
      data: {
        totalEarned,
        history,
        chartData: [
          { week: 'Week 1', amount: totalEarned * 0.15 },
          { week: 'Week 2', amount: totalEarned * 0.35 },
          { week: 'Week 3', amount: totalEarned * 0.20 },
          { week: 'Week 4', amount: totalEarned * 0.30 }
        ]
      }
    });
  }
});

app.get('/api/tutor/:id/doubts', async (req, res) => {
  const { id } = req.params;
  const tutor = await findTutor(id);
  if (!tutor) {
    return res.status(404).json({ success: false, error: 'Tutor not found' });
  }

  if (dbConnected) {
    try {
      const doubts = await Doubt.find({ tutorName: tutor.name }).populate('studentId');
      return res.json({ success: true, data: doubts });
    } catch (err) {
      return res.status(500).json({ success: false, error: err.message });
    }
  } else {
    const db = readJsonDB();
    const doubts = (db.doubts || []).filter(d => d.tutorName === tutor.name);
    return res.json({ success: true, data: doubts });
  }
});

app.post('/api/tutor/:id/doubts/reply', async (req, res) => {
  const { id } = req.params;
  const { doubtId, text } = req.body;
  const tutor = await findTutor(id);
  if (!tutor) {
    return res.status(404).json({ success: false, error: 'Tutor not found' });
  }

  const newMsg = {
    sender: 'tutor',
    text,
    time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
  };

  if (dbConnected) {
    try {
      const doubt = await Doubt.findById(doubtId);
      if (!doubt) {
        return res.status(404).json({ success: false, error: 'Doubt thread not found' });
      }
      doubt.chat.push(newMsg);
      await doubt.save();
      return res.json({ success: true, data: doubt.chat });
    } catch (err) {
      return res.status(500).json({ success: false, error: err.message });
    }
  } else {
    const db = readJsonDB();
    const doubt = (db.doubts || []).find(d => d._id === doubtId);
    if (!doubt) {
      return res.status(404).json({ success: false, error: 'Doubt thread not found' });
    }
    if (!doubt.chat) doubt.chat = [];
    doubt.chat.push(newMsg);
    writeJsonDB(db);
    return res.json({ success: true, data: doubt.chat });
  }
});

app.get('/api/mentor/:id/doubts', async (req, res) => {
  const { id } = req.params;
  const mentor = await findMentor(id);
  if (!mentor) {
    return res.status(404).json({ success: false, error: 'Mentor not found' });
  }

  if (dbConnected) {
    try {
      const doubts = await Doubt.find({ tutorName: mentor.name }).populate('studentId');
      return res.json({ success: true, data: doubts });
    } catch (err) {
      return res.status(500).json({ success: false, error: err.message });
    }
  } else {
    const db = readJsonDB();
    const doubts = (db.doubts || []).filter(d => d.tutorName === mentor.name);
    return res.json({ success: true, data: doubts });
  }
});

app.post('/api/mentor/:id/doubts/reply', async (req, res) => {
  const { id } = req.params;
  const { doubtId, text } = req.body;
  const mentor = await findMentor(id);
  if (!mentor) {
    return res.status(404).json({ success: false, error: 'Mentor not found' });
  }

  const newMsg = {
    sender: 'tutor',
    text,
    time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
  };

  if (dbConnected) {
    try {
      const doubt = await Doubt.findById(doubtId);
      if (!doubt) {
        return res.status(404).json({ success: false, error: 'Doubt thread not found' });
      }
      doubt.chat.push(newMsg);
      await doubt.save();
      return res.json({ success: true, data: doubt.chat });
    } catch (err) {
      return res.status(500).json({ success: false, error: err.message });
    }
  } else {
    const db = readJsonDB();
    const doubt = (db.doubts || []).find(d => d._id === doubtId);
    if (!doubt) {
      return res.status(404).json({ success: false, error: 'Doubt thread not found' });
    }
    if (!doubt.chat) doubt.chat = [];
    doubt.chat.push(newMsg);
    writeJsonDB(db);
    return res.json({ success: true, data: doubt.chat });
  }
});

app.post('/api/tutor/:id/webinar', async (req, res) => {
  const { id } = req.params;
  const { title, description, scheduledAt, price } = req.body;
  const tutor = await findTutor(id);
  if (!tutor) {
    return res.status(404).json({ success: false, error: 'Tutor not found' });
  }

  const newWebinarData = {
    title,
    instructor: tutor.name,
    role: tutor.role || 'Staff Engineer at Vercel',
    rating: 4.8,
    studentsCount: 0,
    type: 'live',
    price: price || '$29',
    image: 'https://images.unsplash.com/photo-1531403009284-440f080d1e12?auto=format&fit=crop&q=80&w=400',
    description,
    duration: '2 hours',
    scheduledAt,
    registered: false
  };

  if (dbConnected) {
    try {
      const created = await Course.create(newWebinarData);
      return res.json({ success: true, course: created });
    } catch (err) {
      return res.status(500).json({ success: false, error: err.message });
    }
  } else {
    const db = readJsonDB();
    const newCourse = {
      _id: `course-${Date.now()}`,
      ...newWebinarData
    };
    db.courses.push(newCourse);
    writeJsonDB(db);
    return res.json({ success: true, course: newCourse });
  }
});

// -------------------------------------------------------------
// 5. Mentor Application & Admin Approval Routes
// -------------------------------------------------------------

app.post('/api/mentor/:id/apply', async (req, res) => {
  const { id } = req.params;
  const { title, company, skills, experience, portfolio, qualifications, experienceYears, experienceProof } = req.body;
  
  const skillsArray = typeof skills === 'string' ? skills.split(',').map(s => s.trim()) : skills;
  const application = { title, company, skills: skillsArray, experience, portfolio, qualifications: qualifications || [], experienceYears: experienceYears || 0, experienceProof: experienceProof || '', appliedAt: new Date().toISOString() };
  
  if (dbConnected) {
    try {
      const user = await User.findById(id);
      if (!user) return res.status(404).json({ success: false, error: 'User not found' });
      user.mentorStatus = 'Pending';
      user.mentorApplication = application;
      user.markModified('mentorApplication');
      await user.save();
      return res.json({ success: true, mentorStatus: 'Pending', mentorApplication: application });
    } catch (err) {
      return res.status(500).json({ success: false, error: err.message });
    }
  } else {
    const db = readJsonDB();
    const user = db.users.find(u => u._id === id);
    if (!user) return res.status(404).json({ success: false, error: 'User not found' });
    user.mentorStatus = 'Pending';
    user.mentorApplication = application;
    writeJsonDB(db);
    return res.json({ success: true, mentorStatus: 'Pending', mentorApplication: application });
  }
});

app.get('/api/admin/applications', async (req, res) => {
  if (dbConnected) {
    try {
      const pendingMentors = await User.find({ role: { $in: ['Tutor', 'Project Mentor'] }, mentorStatus: 'Pending' });
      return res.json({ success: true, applications: pendingMentors });
    } catch (err) {
      return res.status(500).json({ success: false, error: err.message });
    }
  } else {
    const db = readJsonDB();
    const pendingMentors = db.users.filter(u => (u.role === 'Tutor' || u.role === 'Project Mentor') && u.mentorStatus === 'Pending');
    return res.json({ success: true, applications: pendingMentors });
  }
});

app.post('/api/admin/approve', async (req, res) => {
  const { userId, status } = req.body; // status could be 'Approved' or 'Not Applied'
  
  if (dbConnected) {
    try {
      const user = await User.findById(userId);
      if (!user) return res.status(404).json({ success: false, error: 'User not found' });
      user.mentorStatus = status || 'Approved';
      await user.save();
      return res.json({ success: true, mentorStatus: user.mentorStatus });
    } catch (err) {
      return res.status(500).json({ success: false, error: err.message });
    }
  } else {
    const db = readJsonDB();
    const user = db.users.find(u => u._id === userId);
    if (!user) return res.status(404).json({ success: false, error: 'User not found' });
    user.mentorStatus = status || 'Approved';
    writeJsonDB(db);
    return res.json({ success: true, mentorStatus: user.mentorStatus });
  }
});

// -------------------------------------------------------------
// 6. Course Creation, Public Profile & Tuition Booking Routes
// -------------------------------------------------------------

app.post('/api/tutor/:id/courses/create', async (req, res) => {
  const { id } = req.params;
  const { title, description, price, type, image, duration, scheduledAt, modules } = req.body;
  const tutor = await findTutor(id);
  if (!tutor) {
    return res.status(404).json({ success: false, error: 'Tutor not found' });
  }

  const newCourseData = {
    title,
    description,
    price,
    type: type || 'preposted',
    image: image || 'https://images.unsplash.com/photo-1531403009284-440f080d1e12?auto=format&fit=crop&q=80&w=400',
    duration: duration || '1 hour',
    scheduledAt: scheduledAt || null,
    modules: modules || [],
    instructor: tutor.name,
    studentsCount: 0,
    rating: 0,
    registered: false
  };

  if (dbConnected) {
    try {
      const created = await Course.create(newCourseData);
      return res.json({ success: true, course: created });
    } catch (err) {
      return res.status(500).json({ success: false, error: err.message });
    }
  } else {
    const db = readJsonDB();
    const newCourse = {
      _id: `course-${Date.now()}`,
      ...newCourseData
    };
    db.courses.push(newCourse);
    writeJsonDB(db);
    return res.json({ success: true, course: newCourse });
  }
});

app.get('/api/mentor/:id/public-profile', async (req, res) => {
  const { id } = req.params;

  if (dbConnected) {
    try {
      const user = await User.findById(id);
      if (!user) return res.status(404).json({ success: false, error: 'User not found' });

      const courses = await Course.find({ instructor: user.name });
      const app = user.mentorApplication || {};

      return res.json({
        success: true,
        profile: {
          name: user.name,
          avatar: user.avatar,
          title: app.title || '',
          company: app.company || '',
          skills: app.skills || [],
          experience: app.experience || '',
          portfolio: app.portfolio || '',
          qualifications: app.qualifications || [],
          experienceYears: app.experienceYears || 0,
          rating: 4.8,
          mentorStatus: user.mentorStatus,
          courses,
          services: ['Course Enrollment', 'Personal Tuition', 'Doubt Solving', 'Live Webinars']
        }
      });
    } catch (err) {
      return res.status(500).json({ success: false, error: err.message });
    }
  } else {
    const db = readJsonDB();
    const user = db.users.find(u => u._id === id);
    if (!user) return res.status(404).json({ success: false, error: 'User not found' });

    const courses = db.courses.filter(c => c.instructor === user.name);
    const app = user.mentorApplication || {};

    return res.json({
      success: true,
      profile: {
        name: user.name,
        avatar: user.avatar,
        title: app.title || '',
        company: app.company || '',
        skills: app.skills || [],
        experience: app.experience || '',
        portfolio: app.portfolio || '',
        qualifications: app.qualifications || [],
        experienceYears: app.experienceYears || 0,
        rating: 4.8,
        mentorStatus: user.mentorStatus,
        courses,
        services: ['Course Enrollment', 'Personal Tuition', 'Doubt Solving', 'Live Webinars']
      }
    });
  }
});

app.post('/api/mentor/:id/book-tuition', async (req, res) => {
  const { id } = req.params;
  const { studentId, topic, preferredDate, preferredTime, duration } = req.body;

  const booking = {
    _id: `booking-${Date.now()}`,
    mentorId: id,
    studentId,
    topic,
    preferredDate,
    preferredTime,
    duration,
    status: 'Requested',
    createdAt: new Date().toISOString()
  };

  if (dbConnected) {
    try {
      // For MongoDB, store in a generic collection or return directly
      return res.json({ success: true, booking });
    } catch (err) {
      return res.status(500).json({ success: false, error: err.message });
    }
  } else {
    const db = readJsonDB();
    if (!db.tuitionBookings) db.tuitionBookings = [];
    db.tuitionBookings.push(booking);
    writeJsonDB(db);
    return res.json({ success: true, booking });
  }
});

// =============================================================
// NEW DEVELOPMENTS FOR USER-DASHBOARD FINALIZATION
// =============================================================

// 1. Submit Course Quality Complaint (from Student Classroom page)
app.post('/api/courses/complaint', async (req, res) => {
  const { studentName, studentEmail, courseId, courseTitle, description } = req.body;
  const newComplaint = {
    _id: `complaint-${Date.now()}`,
    studentName: studentName || 'Prince Yadav',
    studentEmail: studentEmail || 'prince@matrik.com',
    courseId,
    courseTitle,
    description,
    status: 'Pending',
    createdAt: new Date().toISOString()
  };

  const db = readJsonDB();
  if (!db.complaints) db.complaints = [];
  db.complaints.unshift(newComplaint);
  writeJsonDB(db);

  return res.json({ success: true, complaint: newComplaint });
});

// 2. Submit App Feedback
app.post('/api/app-feedback', async (req, res) => {
  const { userName, userEmail, rating, comments } = req.body;
  const newFeedback = {
    _id: `feedback-${Date.now()}`,
    userName: userName || 'Prince Yadav',
    userEmail: userEmail || 'prince@matrik.com',
    rating: parseInt(rating) || 5,
    comments,
    createdAt: new Date().toISOString()
  };

  const db = readJsonDB();
  if (!db.appFeedback) db.appFeedback = [];
  db.appFeedback.unshift(newFeedback);
  writeJsonDB(db);

  return res.json({ success: true, feedback: newFeedback });
});

// 3. Admin: Get all complaints
app.get('/api/admin/complaints', async (req, res) => {
  const db = readJsonDB();
  return res.json({ success: true, complaints: db.complaints || [] });
});

// 4. Admin: Resolve a complaint
app.post('/api/admin/complaints/:id/resolve', async (req, res) => {
  const { id } = req.params;
  const { status } = req.body; // status could be 'Resolved' or 'Pending' or 'Flagged'
  const db = readJsonDB();
  const complaint = (db.complaints || []).find(c => c._id === id);
  if (complaint) {
    complaint.status = status || 'Resolved';
    writeJsonDB(db);
    return res.json({ success: true, complaint });
  }
  return res.status(404).json({ success: false, error: 'Complaint not found' });
});

// 5. Admin: Get all app feedback
app.get('/api/admin/feedback', async (req, res) => {
  const db = readJsonDB();
  return res.json({ success: true, feedback: db.appFeedback || [] });
});

// 6. Admin: Get all users
app.get('/api/admin/users', async (req, res) => {
  const db = readJsonDB();
  return res.json({ success: true, users: db.users || [] });
});

// 7. Admin: Update a user (Adjust Role, Wallet Balance, Status)
app.post('/api/admin/users/:id/update', async (req, res) => {
  const { id } = req.params;
  const { role, walletBalance, status } = req.body; // status could be 'Active' or 'Deactivated'
  const db = readJsonDB();
  const user = db.users.find(u => u._id === id);
  if (user) {
    if (role !== undefined) user.role = role;
    if (walletBalance !== undefined) user.walletBalance = parseFloat(walletBalance) || 0;
    if (status !== undefined) user.status = status;
    writeJsonDB(db);
    return res.json({ success: true, user });
  }
  return res.status(404).json({ success: false, error: 'User not found' });
});

// 8. Tutor: Get enrolled students list
app.get('/api/tutor/:id/students', async (req, res) => {
  const { id } = req.params;
  const tutor = await findTutor(id);
  if (!tutor) {
    return res.status(404).json({ success: false, error: 'Tutor not found' });
  }

  const db = readJsonDB();
  // Get all courses by this tutor
  const tutorCourses = db.courses.filter(c => c.instructor === tutor.name);
  const courseIds = tutorCourses.map(c => c._id);

  // Find all students who have any of these course IDs in their trials/purchases
  const enrolledStudents = [];
  db.users.forEach(user => {
    if (user.role === 'Student') {
      const studentTrials = user.trials || [];
      studentTrials.forEach(trial => {
        if (courseIds.includes(trial.courseId)) {
          const course = tutorCourses.find(c => c._id === trial.courseId);
          enrolledStudents.push({
            studentId: user._id,
            studentName: user.name,
            studentEmail: user.email,
            studentAvatar: user.avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=100',
            courseId: course._id,
            courseTitle: course.title,
            startDate: trial.startDate || new Date().toISOString(),
            progress: 35, // Mock course progress percentage
            status: 'Active Trial' // or 'Paid'
          });
        }
      });
    }
  });

  return res.json({ success: true, data: enrolledStudents });
});

// 8b. Student: Get doubt thread for a course
app.get('/api/student/:studentId/course/:courseId/doubts', async (req, res) => {
  const { studentId, courseId } = req.params;
  const { tutorName } = req.query;
  const db = readJsonDB();
  let doubts = (db.doubts || []).filter(d => d.studentId === studentId && d.courseId === courseId);
  if (tutorName) {
    doubts = doubts.filter(d => d.tutorName === tutorName);
  }
  return res.json({ success: true, data: doubts });
});

// 8c. Student: Create or send message in a doubt thread
app.post('/api/student/doubts/create-or-message', async (req, res) => {
  const { studentId, studentName, courseId, courseTitle, tutorName, text } = req.body;
  const db = readJsonDB();
  if (!db.doubts) db.doubts = [];

  let doubt = db.doubts.find(d => d.studentId === studentId && d.courseId === courseId && d.tutorName === tutorName);
  const newMsg = {
    sender: 'user',
    text,
    time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
  };

  if (doubt) {
    if (!doubt.chat) doubt.chat = [];
    doubt.chat.push(newMsg);
    doubt.status = 'Unresolved';
  } else {
    doubt = {
      _id: `doubt-${Date.now()}`,
      studentId,
      studentName: studentName || 'Prince Yadav',
      courseId,
      courseTitle,
      tutorName,
      status: 'Unresolved',
      chat: [newMsg]
    };
    db.doubts.push(doubt);
  }

  writeJsonDB(db);
  return res.json({ success: true, doubt });
});

// 9. Project Mentor: Create a Mentorship Request (replaces immediate hire)
app.post('/api/mentorship/request', async (req, res) => {
  const { userId, mentor, projectTitle, projectDescription } = req.body;
  const db = readJsonDB();

  const initialMilestones = [
    { text: 'Define project scope and data model architecture', status: 'todo' },
    { text: 'Initialize repository and setup core layout & style system', status: 'todo' },
    { text: 'Build page routing & mockup dashboards', status: 'todo' }
  ];

  const initialChat = [
    { sender: 'mentor', text: `Hello! I received your mentorship request for "${projectTitle}". I am reviewing your request.`, time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) }
  ];

  const newMentorship = {
    _id: `mship-${Date.now()}`,
    studentId: userId,
    mentor,
    projectTitle,
    projectDescription,
    progress: 0,
    status: 'Requested', // Start as Requested
    milestones: initialMilestones.map((m, i) => ({ ...m, _id: `m-${i + 1}-${Date.now()}` })),
    chat: initialChat,
    createdAt: new Date().toISOString()
  };

  db.mentorships.push(newMentorship);
  writeJsonDB(db);

  return res.json({ success: true, mentorship: newMentorship });
});

// 10. Project Mentor: Accept request
app.post('/api/mentorship/:id/accept', async (req, res) => {
  const { id } = req.params;
  const db = readJsonDB();
  const mship = db.mentorships.find(m => m._id === id);
  if (mship) {
    mship.status = 'Accepted'; // Mentor accepted, waiting for payment from student
    mship.chat.push({
      sender: 'mentor',
      text: 'I have approved your project request! Please complete the subscription payment to activate our Kanban workspace.',
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    });
    writeJsonDB(db);
    return res.json({ success: true, mentorship: mship });
  }
  return res.status(404).json({ success: false, error: 'Mentorship request not found' });
});

// 11. Student: Pay for mentorship request
app.post('/api/mentorship/:id/pay', async (req, res) => {
  const { id } = req.params;
  const db = readJsonDB();
  const mship = db.mentorships.find(m => m._id === id);
  if (!mship) {
    return res.status(404).json({ success: false, error: 'Mentorship request not found' });
  }

  const student = db.users.find(u => u._id === mship.studentId);
  if (!student) {
    return res.status(404).json({ success: false, error: 'Student not found' });
  }

  const rateNumber = parseFloat(mship.mentor.monthlyRate.replace('$', '').split('/')[0]) || 149;
  if (student.walletBalance < rateNumber) {
    return res.status(400).json({ success: false, error: 'Insufficient wallet balance. Please add credits first.' });
  }

  // Deduct balance from student
  student.walletBalance -= rateNumber;

  // Add to mentor earnings/balance if mentor has user account
  const mentorUser = db.users.find(u => u.name === mship.mentor.name || u._id === mship.mentor.id);
  if (mentorUser) {
    mentorUser.walletBalance = (mentorUser.walletBalance || 0) + rateNumber;
  }

  // Activate mentorship
  mship.status = 'Active';
  mship.chat.push({
    sender: 'mentor',
    text: 'Payment received! Our workspace is now fully active. Let\'s build something awesome.',
    time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
  });

  writeJsonDB(db);
  return res.json({ success: true, mentorship: mship, walletBalance: student.walletBalance });
});

// Start server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`\n======================================================`);
  console.log(`🚀 Matrik Backend Server running on http://localhost:${PORT}`);
  console.log(`======================================================\n`);
});
