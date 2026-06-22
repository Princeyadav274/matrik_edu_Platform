import mongoose from 'mongoose';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';

// Import models
import User from './models/User.js';
import Course from './models/Course.js';
import Mentorship from './models/Mentorship.js';
import ReviewRequest from './models/ReviewRequest.js';
import Doubt from './models/Doubt.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config();

const usersData = [
  {
    name: 'Prince Yadav',
    email: 'prince@matrik.com',
    avatar: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&q=80&w=200',
    role: 'Student',
    walletBalance: 120.00,
    subscriptionStatus: 'Premium',
    theme: 'dark',
    trials: []
  },
  {
    name: 'Matrik Admin',
    email: 'admin@matrik.com',
    avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=200',
    role: 'Admin',
    walletBalance: 500.00,
    subscriptionStatus: 'Premium',
    theme: 'dark',
    trials: []
  },
  {
    name: 'David Miller',
    email: 'david@matrik.com',
    avatar: 'https://images.unsplash.com/photo-1579038773867-044c48829161?auto=format&fit=crop&q=80&w=200',
    role: 'Tutor',
    walletBalance: 200.00,
    subscriptionStatus: 'Premium',
    theme: 'dark',
    trials: [],
    mentorStatus: 'Approved'
  },
  {
    name: 'Arjun Sharma',
    email: 'arjun@matrik.com',
    avatar: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&q=80&w=200',
    role: 'Project Mentor',
    walletBalance: 200.00,
    subscriptionStatus: 'Premium',
    theme: 'dark',
    trials: [],
    mentorStatus: 'Approved'
  }
];

const coursesData = [
  {
    title: 'Full Stack React & Node Masterclass',
    instructor: 'David Miller',
    role: 'Staff Engineer at Vercel',
    rating: 4.9,
    studentsCount: 1240,
    type: 'preposted',
    price: '$49',
    image: 'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?auto=format&fit=crop&q=80&w=400',
    description: 'Learn to build production-ready full stack applications with React, Express, and MongoDB. Includes 3-Day Free Trial access.',
    duration: '18 hours',
    modules: [
      { title: 'Project Initialization & Vite Setup', duration: '45 mins', completed: true },
      { title: 'Designing Reusable Layouts with CSS Variables', duration: '1 hour 15 mins', completed: true },
      { title: 'React State Management (Context API)', duration: '55 mins', completed: false },
      { title: 'Building RESTful APIs with Express', duration: '2 hours', completed: false }
    ]
  },
  {
    title: 'Advanced System Design for Scale',
    instructor: 'Sophia Chen',
    role: 'Principal Architect at Netflix',
    rating: 5.0,
    studentsCount: 890,
    type: 'preposted',
    price: '$79',
    image: 'https://images.unsplash.com/photo-1605810230434-7631ac76ec81?auto=format&fit=crop&q=80&w=400',
    description: 'A deep dive into high-availability databases, load balancers, caching, and microservices.',
    duration: '14 hours',
    modules: [
      { title: 'Scale 101: Vertical vs Horizontal scaling', duration: '30 mins', completed: true },
      { title: 'Cache Strategies (Redis, Memcached)', duration: '1 hour', completed: false },
      { title: 'Message Queues (Kafka vs RabbitMQ)', duration: '1 hour 30 mins', completed: false }
    ]
  },
  {
    title: 'Live: Building Real-Time Collaborative Whiteboards',
    instructor: 'Marcus Aurelius',
    role: 'Tech Lead at Figma',
    rating: 4.8,
    studentsCount: 350,
    type: 'live',
    price: '$29',
    image: 'https://images.unsplash.com/photo-1531403009284-440f080d1e12?auto=format&fit=crop&q=80&w=400',
    description: 'An interactive live-coding session covering WebSockets, OT, and CRDTs for real-time document sync.',
    scheduledAt: 'June 20, 2026 at 6:30 PM (IST)',
    registered: false
  },
  {
    title: 'Live: CSS Grid & Flexbox Masterclass',
    instructor: 'Aria Sterling',
    role: 'Senior UI Architect',
    rating: 4.7,
    studentsCount: 120,
    type: 'live',
    price: '$19',
    image: 'https://images.unsplash.com/photo-1507238691740-187a5b1d37b8?auto=format&fit=crop&q=80&w=400',
    description: 'Live layout builder! Showing advanced styling layouts, responsive cards, and dynamic grid layouts without frameworks.',
    scheduledAt: 'June 22, 2026 at 4:00 PM (IST)',
    registered: true
  }
];

const mentorsData = [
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

// Helper to write to JSON backup file
const writeBackupFile = (data) => {
  const filePath = path.join(__dirname, 'data.json');
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf-8');
  console.log(`✓ JSON Local Database Fallback seeded successfully at: ${filePath}`);
};

const run = async () => {
  console.log('Seeding Database...');
  
  // Format local backup structure
  const backupData = {
    users: usersData.map((u, i) => ({ ...u, _id: `user-${i + 1}` })),
    courses: coursesData.map((c, i) => ({ ...c, _id: `course-${i + 1}` })),
    mentors: mentorsData,
    mentorships: [
      {
        _id: 'mship-2',
        status: 'Active',
        studentId: 'user-1',
        mentor: mentorsData[3], // Arjun Sharma
        projectTitle: 'Skill Swap Platform',
        projectDescription: 'A MERN stack project for collaborative local skill swaps.',
        progress: 33,
        milestones: [
          { _id: 'm-2-1', text: 'Setup backend routing and express boilerplate', status: 'done' },
          { _id: 'm-2-2', text: 'Design react landing components', status: 'progress' },
          { _id: 'm-2-3', text: 'Integrate skill search matching algorithm', status: 'todo' }
        ],
        chat: [
          { sender: 'user', text: 'Hello Arjun! Ready to start working on the matching search logic.', time: 'Yesterday' },
          { sender: 'mentor', text: 'Great! Let\'s review the express router structure first.', time: 'Yesterday' }
        ],
        meetings: [
          {
            id: 'meet-default-1',
            date: 'June 25, 2026',
            time: '11:30 AM',
            topic: 'Architecture & CSS System Review',
            status: 'Scheduled',
            joined: false
          }
        ]
      },
      {
        _id: 'mship-1',
        status: 'Active',
        studentId: 'user-1',
        mentor: mentorsData[0],
        projectTitle: 'Matrik Developer Platform',
        projectDescription: 'A paid educational platform for project reviews, developer classrooms, and direct expert mentorship.',
        progress: 40,
        milestones: [
          { _id: 'm-1', text: 'Define project scope and data model architecture', status: 'done' },
          { _id: 'm-1-2', text: 'Initialize repository and setup core layout & style system', status: 'done' },
          { _id: 'm-1-3', text: 'Build page routing & mockup dashboards', status: 'progress' },
          { _id: 'm-1-4', text: 'Implement live socket-based mock chat and booking portals', status: 'todo' },
          { _id: 'm-1-5', text: 'Set up Express API mock calls & local database syncing', status: 'todo' }
        ],
        chat: [
          { sender: 'mentor', text: 'Hey Prince! I saw you updated index.css. The glassmorphic tokens look amazing.', time: '10:15 AM' },
          { sender: 'user', text: 'Thanks Sarah! I wanted to make sure our interface felt premium right out of the box.', time: '10:18 AM' },
          { sender: 'mentor', text: 'It really does. Let me know when you finish the core page layouts. We will run a review request.', time: '10:20 AM' }
        ]
      }
    ],
    reviews: [
      {
        _id: 'rev-1',
        studentId: 'user-1',
        projectTitle: 'Matrik Platform - CSS Design System',
        requestedMentor: 'Elena Rostova',
        avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&q=80&w=200',
        company: 'Spotify',
        status: 'Reviewed',
        requestDate: 'June 15, 2026',
        reviewMessage: 'Prince wanted input on colors and transparency gradients.',
        feedback: {
          reviewer: 'Elena Rostova',
          date: 'June 16, 2026',
          rating: 5,
          comments: 'Excellent layout structure. The glowing utility classes and border variables make the components pop. I highly recommend using 12px blur on cards for maximum readability on varying screen resolutions.'
        }
      },
      {
        _id: 'rev-2',
        studentId: 'user-1',
        projectTitle: 'Matrik Platform - State Management Architecture',
        requestedMentor: 'Alex Rivera',
        avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=200',
        company: 'Google',
        status: 'Pending Review',
        requestDate: 'June 17, 2026',
        reviewMessage: 'Requested help with React Context structuring and local sync performance.',
        feedback: null
      }
    ],
    doubts: [
      {
        _id: 'doubt-1',
        studentId: 'user-1',
        studentName: 'Prince Yadav',
        courseId: 'course-1',
        courseTitle: 'Full Stack React & Node Masterclass',
        tutorName: 'David Miller',
        status: 'Unresolved',
        chat: [
          { sender: 'user', text: "Hey David, I'm getting a MongoNetworkError when trying to start my express server. What should I check?", time: '10:15 AM' }
        ]
      },
      {
        _id: 'doubt-2',
        studentId: 'user-1',
        studentName: 'Prince Yadav',
        courseId: 'course-1',
        courseTitle: 'Full Stack React & Node Masterclass',
        tutorName: 'David Miller',
        status: 'Unresolved',
        chat: [
          { sender: 'user', text: "Hi, in Module 2, the CSS variables aren't overriding properly on light theme. Do we need a custom dataset attribute?", time: 'Yesterday' }
        ]
      },
      {
        _id: 'doubt-3',
        studentId: 'user-1',
        studentName: 'Prince Yadav',
        courseId: 'course-2',
        courseTitle: 'Advanced System Design for Scale',
        tutorName: 'Sophia Chen',
        status: 'Unresolved',
        chat: [
          { sender: 'user', text: "Sophia, what is the best way to handle session replication across multiple nodes when not using Redis?", time: '2 hours ago' }
        ]
      }
    ],
    complaints: [
      {
        _id: 'complaint-1',
        studentName: 'Prince Yadav',
        studentEmail: 'prince@matrik.com',
        courseId: 'course-1',
        courseTitle: 'Full Stack React & Node Masterclass',
        description: 'The video in Module 3 has lag issues and the voice is out of sync. Please check.',
        status: 'Pending',
        createdAt: new Date().toISOString()
      }
    ],
    appFeedback: [
      {
        _id: 'feedback-1',
        userName: 'Prince Yadav',
        userEmail: 'prince@matrik.com',
        rating: 5,
        comments: 'The interactive Kanban workspaces are extremely clean. Loving the layout!',
        createdAt: new Date().toISOString()
      }
    ]
  };

  // Seed the JSON file fallback (always does this so offline works)
  writeBackupFile(backupData);

  // Try seeding MongoDB if available
  const uri = process.env.MONGODB_URI || 'mongodb://localhost:27017/matrik';
  try {
    mongoose.set('strictQuery', false);
    await mongoose.connect(uri, { serverSelectionTimeoutMS: 2000 });
    console.log('Connected to MongoDB successfully. Clearing collection states...');
    
    await User.deleteMany({});
    await Course.deleteMany({});
    await Mentorship.deleteMany({});
    await ReviewRequest.deleteMany({});
    await Doubt.deleteMany({});
    
    // Seed Users
    const createdUsers = await User.insertMany(usersData);
    const userId = createdUsers[0]._id;
    console.log(`✓ Seeded ${createdUsers.length} users.`);
    
    // Seed Courses
    const createdCourses = await Course.insertMany(coursesData);
    console.log(`✓ Seeded ${createdCourses.length} courses.`);

    // Seed Mentorships linked to this user
    const mentorships = [
      {
        studentId: userId,
        mentor: mentorsData[3], // Arjun Sharma
        projectTitle: 'Skill Swap Platform',
        projectDescription: 'A MERN stack project for collaborative local skill swaps.',
        progress: 33,
        milestones: [
          { text: 'Setup backend routing and express boilerplate', status: 'done' },
          { text: 'Design react landing components', status: 'progress' },
          { text: 'Integrate skill search matching algorithm', status: 'todo' }
        ],
        chat: [
          { sender: 'user', text: 'Hello Arjun! Ready to start working on the matching search logic.', time: 'Yesterday' },
          { sender: 'mentor', text: 'Great! Let\'s review the express router structure first.', time: 'Yesterday' }
        ],
        meetings: [
          {
            id: 'meet-default-1',
            date: 'June 25, 2026',
            time: '11:30 AM',
            topic: 'Architecture & CSS System Review',
            status: 'Scheduled',
            joined: false
          }
        ]
      },
      {
        studentId: userId,
        mentor: mentorsData[0],
        projectTitle: 'Matrik Developer Platform',
        projectDescription: 'A paid educational platform for project reviews, developer classrooms, and direct expert mentorship.',
        progress: 40,
        milestones: [
          { text: 'Define project scope and data model architecture', status: 'done' },
          { text: 'Initialize repository and setup core layout & style system', status: 'done' },
          { text: 'Build page routing & mockup dashboards', status: 'progress' },
          { text: 'Implement live socket-based mock chat and booking portals', status: 'todo' },
          { text: 'Set up Express API mock calls & local database syncing', status: 'todo' }
        ],
        chat: [
          { sender: 'mentor', text: 'Hey Prince! I saw you updated index.css. The glassmorphic tokens look amazing.', time: '10:15 AM' },
          { sender: 'user', text: 'Thanks Sarah! I wanted to make sure our interface felt premium right out of the box.', time: '10:18 AM' },
          { sender: 'mentor', text: 'It really does. Let know when you finish the core page layouts. We will run a review request.', time: '10:20 AM' }
        ]
      }
    ];
    await Mentorship.insertMany(mentorships);
    console.log(`✓ Seeded active project mentorships.`);

    // Seed Review Requests linked to this user
    const reviews = [
      {
        studentId: userId,
        projectTitle: 'Matrik Platform - CSS Design System',
        requestedMentor: 'Elena Rostova',
        avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&q=80&w=200',
        company: 'Spotify',
        status: 'Reviewed',
        requestDate: 'June 15, 2026',
        reviewMessage: 'Prince wanted input on colors and transparency gradients.',
        feedback: {
          reviewer: 'Elena Rostova',
          date: 'June 16, 2026',
          rating: 5,
          comments: 'Excellent layout structure. The glowing utility classes and border variables make the components pop. I highly recommend using 12px blur on cards for maximum readability on varying screen resolutions.'
        }
      },
      {
        studentId: userId,
        projectTitle: 'Matrik Platform - State Management Architecture',
        requestedMentor: 'Alex Rivera',
        avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=200',
        company: 'Google',
        status: 'Pending Review',
        requestDate: 'June 17, 2026',
        reviewMessage: 'Requested help with React Context structuring and local sync performance.',
        feedback: null
      }
    ];
    await ReviewRequest.insertMany(reviews);
    console.log(`✓ Seeded review requests.`);

    // Seed Doubts
    const doubts = [
      {
        studentId: userId,
        studentName: 'Prince Yadav',
        courseId: createdCourses[0]._id,
        courseTitle: createdCourses[0].title,
        tutorName: 'David Miller',
        status: 'Unresolved',
        chat: [
          { sender: 'user', text: "Hey David, I'm getting a MongoNetworkError when trying to start my express server. What should I check?", time: '10:15 AM' }
        ]
      },
      {
        studentId: userId,
        studentName: 'Prince Yadav',
        courseId: createdCourses[0]._id,
        courseTitle: createdCourses[0].title,
        tutorName: 'David Miller',
        status: 'Unresolved',
        chat: [
          { sender: 'user', text: "Hi, in Module 2, the CSS variables aren't overriding properly on light theme. Do we need a custom dataset attribute?", time: 'Yesterday' }
        ]
      },
      {
        studentId: userId,
        studentName: 'Prince Yadav',
        courseId: createdCourses[1]._id,
        courseTitle: createdCourses[1].title,
        tutorName: 'Sophia Chen',
        status: 'Unresolved',
        chat: [
          { sender: 'user', text: "Sophia, what is the best way to handle session replication across multiple nodes when not using Redis?", time: '2 hours ago' }
        ]
      }
    ];
    await Doubt.insertMany(doubts);
    console.log(`✓ Seeded student doubt tickets.`);

    console.log('✓ MongoDB database seeded successfully!');
    mongoose.connection.close();
  } catch (err) {
    console.warn('\n⚠️  Could not seed MongoDB (database is offline or not installed).');
    console.log('⚠️  The backend server will automatically run in local JSON persistence mode using server/data.json.');
  }
};

run();
