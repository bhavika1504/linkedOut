// In-memory mock store that provides seamless zero-downtime persistence and seeding

export const isDemoUserId = (userId) => String(userId || '').startsWith('user_demo_');

export const mockUsers = [
  {
    _id: 'user_demo_student_01',
    name: 'Aarav Sharma',
    email: 'aarav@linkedout.dev',
    role: 'student',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=256&q=80',
    createdAt: new Date()
  },
  {
    _id: 'user_demo_recruiter_01',
    name: 'Priya Mehta (Talent Lead)',
    email: 'priya@techcorp.io',
    role: 'recruiter',
    company: 'FinPulse Technologies',
    avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=256&q=80',
    createdAt: new Date()
  },
  {
    _id: 'user_demo_student_02',
    name: 'Ananya Verma',
    email: 'ananya@linkedout.dev',
    role: 'student',
    avatar: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=256&q=80',
    createdAt: new Date()
  },
  {
    _id: 'user_demo_student_03',
    name: 'Rohan Kulkarni',
    email: 'rohan@linkedout.dev',
    role: 'student',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=256&q=80',
    createdAt: new Date()
  },
  {
    _id: 'user_demo_admin_01',
    name: 'Platform Admin',
    email: 'admin@linkedout.dev',
    role: 'admin',
    avatar: '',
    createdAt: new Date()
  }
];

export const mockCareerTwins = [
  {
    _id: 'ct_demo_01',
    userId: 'user_demo_student_01',
    personal: {
      fullName: 'Aarav Sharma',
      headline: 'Full-Stack Developer & Aspiring Cloud Architect | B.Tech CSE \'26',
      bio: 'Enthusiastic full-stack developer passionate about building scalable, high-performance web applications using React, Node.js, and Cloud native technologies. Winner of Smart India Hackathon 2025.',
      email: 'aarav@linkedout.dev',
      phone: '+91 98765 43210',
      location: 'Bangalore, India',
      linkedIn: 'https://linkedin.com/in/aaravsharma-dev',
      github: 'https://github.com/aaravsharma',
      portfolio: 'https://aaravsharma.dev'
    },
    education: [
      {
        _id: 'edu_01',
        institution: 'Indian Institute of Technology, Bangalore',
        degree: 'Bachelor of Technology (B.Tech)',
        fieldOfStudy: 'Computer Science & Engineering',
        startYear: '2022',
        endYear: '2026',
        grade: '8.84 CGPA',
        activities: 'Lead of Google Developer Student Club (GDSC), Core Member Coding Club'
      },
      {
        _id: 'edu_02',
        institution: 'Delhi Public School, R.K. Puram',
        degree: 'Senior Secondary (Class XII)',
        fieldOfStudy: 'Science (PCM + CS)',
        startYear: '2020',
        endYear: '2022',
        grade: '95.6%',
        activities: 'National Cyber Olympiad Gold Medalist'
      }
    ],
    skills: [
      { _id: 'sk_01', name: 'JavaScript', category: 'Languages', proficiency: 'Expert', verified: true, verifiedScore: 100 },
      { _id: 'sk_02', name: 'TypeScript', category: 'Languages', proficiency: 'Advanced', verified: false, verifiedScore: 0 },
      { _id: 'sk_03', name: 'React', category: 'Frameworks', proficiency: 'Expert', verified: true, verifiedScore: 100 },
      { _id: 'sk_04', name: 'Node.js', category: 'Frameworks', proficiency: 'Advanced', verified: true, verifiedScore: 80 },
      { _id: 'sk_05', name: 'Express', category: 'Frameworks', proficiency: 'Advanced', verified: false, verifiedScore: 0 },
      { _id: 'sk_06', name: 'MongoDB', category: 'Databases', proficiency: 'Advanced', verified: false, verifiedScore: 0 },
      { _id: 'sk_07', name: 'PostgreSQL', category: 'Databases', proficiency: 'Intermediate', verified: false, verifiedScore: 0 },
      { _id: 'sk_08', name: 'Docker', category: 'Tools', proficiency: 'Intermediate', verified: false, verifiedScore: 0 },
      { _id: 'sk_09', name: 'Git & GitHub', category: 'Tools', proficiency: 'Expert', verified: false, verifiedScore: 0 },
      { _id: 'sk_10', name: 'Tailwind CSS', category: 'Frameworks', proficiency: 'Expert', verified: false, verifiedScore: 0 },
      { _id: 'sk_11', name: 'REST APIs', category: 'Tools', proficiency: 'Expert', verified: false, verifiedScore: 0 }
    ],
    projects: [
      {
        _id: 'proj_01',
        title: 'NexusAI — Intelligent Collaborative Workspace',
        description: 'Built a real-time collaborative document and task editor with AI summarization, WebSockets sync, and role-based workspace permissions.',
        technologies: ['React', 'Node.js', 'Socket.io', 'MongoDB', 'Gemini AI'],
        liveUrl: 'https://nexusai.demo.app',
        githubUrl: 'https://github.com/aaravsharma/nexus-ai',
        highlights: [
          'Engineered sub-50ms delta sync using WebSockets for 100+ concurrent editors',
          'Integrated Gemini API for document smart completion and automatic action-item extraction',
          'Achieved 99.4% test coverage with Vitest and Supertest'
        ],
        startDate: 'Aug 2025',
        endDate: 'Nov 2025'
      },
      {
        _id: 'proj_02',
        title: 'CryptoTrack Pro — DeFi Analytics Dashboard',
        description: 'High-frequency algorithmic cryptocurrency dashboard tracking real-time order books, price anomalies, and portfolio PnL metrics.',
        technologies: ['React', 'TypeScript', 'Chart.js', 'PostgreSQL', 'Redis'],
        liveUrl: 'https://cryptotrack.demo.app',
        githubUrl: 'https://github.com/aaravsharma/cryptotrack',
        highlights: [
          'Streamlined candlestick charting with WebGL rendering for 50,000+ data points',
          'Implemented secure JWT auth and biometric 2FA workflow'
        ],
        startDate: 'Jan 2025',
        endDate: 'May 2025'
      }
    ],
    experience: [
      {
        _id: 'exp_01',
        role: 'Full Stack Engineering Intern',
        company: 'HyperScale Labs',
        location: 'Bangalore, India (Hybrid)',
        type: 'Internship',
        startDate: 'Jun 2025',
        endDate: 'Aug 2025',
        isCurrent: false,
        responsibilities: [
          'Developed microservices in Node.js and Express processing 25,000+ webhook events daily',
          'Refactored legacy React UI components into responsive, accessible design system',
          'Reduced API query latency by 42% through optimized MongoDB indexing and Redis caching'
        ]
      }
    ],
    certifications: [
      {
        _id: 'cert_01',
        name: 'AWS Certified Cloud Practitioner',
        issuer: 'Amazon Web Services',
        issueDate: '2025',
        credentialUrl: 'https://aws.amazon.com/verification/12345'
      },
      {
        _id: 'cert_02',
        name: 'Meta Front-End Developer Professional Certificate',
        issuer: 'Meta / Coursera',
        issueDate: '2024',
        credentialUrl: 'https://coursera.org/verify/meta-react'
      }
    ],
    preferences: {
      targetRoles: ['Full Stack Developer', 'Frontend Engineer', 'Software Engineer - SDE 1'],
      preferredLocations: ['Bangalore', 'Hyderabad', 'Remote', 'Pune'],
      jobTypes: ['Remote', 'Hybrid'],
      expectedSalary: '₹12,00,000 - ₹18,00,000 / yr',
      noticePeriod: 'Immediate (Internship / Fresher)'
    },
    resumeSettings: {
      preferredTemplate: 'modern',
      customSummary:
        'Enthusiastic full-stack developer passionate about building scalable, high-performance web applications using React, Node.js, and Cloud native technologies. Winner of Smart India Hackathon 2025.',
      achievements: [
        'Winner — Smart India Hackathon 2025',
        'Top 5% on LinkedOut Skill Verification Leaderboard'
      ]
    },
    profileCompletion: 100
  },
  {
    _id: 'ct_demo_02',
    userId: 'user_demo_student_02',
    personal: {
      fullName: 'Ananya Verma',
      headline: 'Frontend Specialist & UI Engineer | React & Design Systems',
      bio: 'Passionate about building accessible, fluid web interfaces with React, TypeScript, and Tailwind CSS.',
      email: 'ananya@linkedout.dev',
      phone: '+91 98111 22334',
      location: 'Hyderabad, India',
      linkedIn: 'https://linkedin.com/in/ananyaverma',
      github: 'https://github.com/ananyaverma',
      portfolio: 'https://ananya.design'
    },
    education: [
      {
        _id: 'edu_03',
        institution: 'NIT Warangal',
        degree: 'B.Tech',
        fieldOfStudy: 'Information Technology',
        startYear: '2022',
        endYear: '2026',
        grade: '9.1 CGPA',
        activities: 'Design Club Lead'
      }
    ],
    skills: [
      { _id: 'sk_21', name: 'React', category: 'Frameworks', proficiency: 'Expert', verified: true, verifiedScore: 100 },
      { _id: 'sk_22', name: 'JavaScript', category: 'Languages', proficiency: 'Advanced', verified: true, verifiedScore: 80 },
      { _id: 'sk_23', name: 'TypeScript', category: 'Languages', proficiency: 'Advanced', verified: false, verifiedScore: 0 },
      { _id: 'sk_24', name: 'Tailwind CSS', category: 'Frameworks', proficiency: 'Expert', verified: false, verifiedScore: 0 }
    ],
    projects: [
      {
        _id: 'proj_03',
        title: 'PulseUI — Accessible Component Kit',
        description: 'Open-source WCAG 2.1 AA component library built with React and Tailwind.',
        technologies: ['React', 'TypeScript', 'Tailwind CSS'],
        liveUrl: 'https://pulseui.demo.app',
        githubUrl: 'https://github.com/ananyaverma/pulse-ui',
        highlights: ['1.2k GitHub stars', 'Zero-runtime CSS architecture'],
        startDate: 'Feb 2025',
        endDate: 'Jul 2025'
      }
    ],
    experience: [],
    certifications: [],
    preferences: {
      targetRoles: ['Frontend Engineer'],
      preferredLocations: ['Hyderabad', 'Bangalore', 'Remote'],
      jobTypes: ['Hybrid', 'Remote'],
      expectedSalary: '₹10,00,000 - ₹15,00,000 / yr',
      noticePeriod: 'Immediate'
    },
    profileCompletion: 90
  },
  {
    _id: 'ct_demo_03',
    userId: 'user_demo_student_03',
    personal: {
      fullName: 'Rohan Kulkarni',
      headline: 'Backend & Data Engineering Enthusiast | Node.js & Python',
      bio: 'Focused on distributed systems, SQL optimization, and automated data pipelines.',
      email: 'rohan@linkedout.dev',
      phone: '+91 97654 32109',
      location: 'Pune, India',
      linkedIn: 'https://linkedin.com/in/rohankulkarni',
      github: 'https://github.com/rohankulkarni',
      portfolio: ''
    },
    education: [
      {
        _id: 'edu_04',
        institution: 'COEP Technological University',
        degree: 'B.Tech',
        fieldOfStudy: 'Computer Engineering',
        startYear: '2022',
        endYear: '2026',
        grade: '8.4 CGPA',
        activities: 'Open Source Contributor'
      }
    ],
    skills: [
      { _id: 'sk_31', name: 'Node.js', category: 'Frameworks', proficiency: 'Advanced', verified: true, verifiedScore: 80 },
      { _id: 'sk_32', name: 'Python', category: 'Languages', proficiency: 'Advanced', verified: true, verifiedScore: 100 },
      { _id: 'sk_33', name: 'MongoDB', category: 'Databases', proficiency: 'Intermediate', verified: false, verifiedScore: 0 },
      { _id: 'sk_34', name: 'SQL', category: 'Databases', proficiency: 'Advanced', verified: false, verifiedScore: 0 }
    ],
    projects: [],
    experience: [],
    certifications: [],
    preferences: {
      targetRoles: ['Backend Developer', 'Data Analyst'],
      preferredLocations: ['Pune', 'Bangalore'],
      jobTypes: ['On-site', 'Hybrid'],
      expectedSalary: '₹9,00,000 - ₹13,00,000 / yr',
      noticePeriod: '1 Month'
    },
    profileCompletion: 70
  }
];

export const mockJobs = [
  {
    _id: 'job_01',
    title: 'Frontend Engineer (React / TypeScript)',
    company: 'FinPulse Technologies',
    logo: '⚡',
    location: 'Bangalore, India',
    type: 'Hybrid',
    employmentType: 'Full-time',
    salaryRange: '₹10,00,000 - ₹15,00,000 / yr',
    experienceLevel: 'Fresher / Entry',
    requiredSkills: ['React', 'JavaScript', 'TypeScript', 'Tailwind CSS', 'REST APIs'],
    preferredSkills: ['Redux Toolkit', 'Next.js', 'Jest'],
    description: 'We are seeking an ambitious Frontend Engineer to craft high-performance, accessible, and delightful fintech interfaces.',
    responsibilities: [
      'Build modular, reusable React UI components with TypeScript',
      'Optimize web performance, Core Web Vitals, and responsive layouts',
      'Collaborate closely with product designers and backend engineers'
    ],
    eligibilityCriteria: {
      minCgpa: 7.0,
      allowedBranches: ['CSE', 'IT', 'ECE', 'Electrical'],
      graduationYears: ['2025', '2026', '2027']
    },
    category: 'Frontend Development',
    postedBy: 'user_demo_recruiter_01',
    isActive: true,
    applicantsCount: 38,
    postedDate: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000)
  },
  {
    _id: 'job_02',
    title: 'Full Stack Software Engineer (MERN)',
    company: 'NovaCloud Systems',
    logo: '☁️',
    location: 'Remote (India)',
    type: 'Remote',
    employmentType: 'Full-time',
    salaryRange: '₹12,00,000 - ₹18,00,000 / yr',
    experienceLevel: 'Fresher / Entry',
    requiredSkills: ['React', 'Node.js', 'Express', 'MongoDB', 'JavaScript'],
    preferredSkills: ['Docker', 'AWS', 'PostgreSQL', 'Git & GitHub'],
    description: 'Join our core platform engineering team building next-generation cloud infrastructure orchestration dashboards.',
    responsibilities: [
      'Design and deploy robust RESTful APIs in Node.js and Express',
      'Implement reactive frontend views in React with real-time telemetry graphs',
      'Maintain database integrity and schema migrations in MongoDB'
    ],
    eligibilityCriteria: {
      minCgpa: 6.5,
      allowedBranches: ['All Engineering Branches'],
      graduationYears: ['2024', '2025', '2026']
    },
    category: 'Full Stack Engineering',
    postedBy: 'user_demo_recruiter_01',
    isActive: true,
    applicantsCount: 64,
    postedDate: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000)
  },
  {
    _id: 'job_03',
    title: 'Backend Developer (Node.js & Microservices)',
    company: 'Zepter E-Commerce',
    logo: '🛍️',
    location: 'Gurgaon, India',
    type: 'On-site',
    employmentType: 'Full-time',
    salaryRange: '₹9,00,000 - ₹14,00,000 / yr',
    experienceLevel: 'Fresher / Entry',
    requiredSkills: ['Node.js', 'Express', 'MongoDB', 'REST APIs', 'Git & GitHub'],
    preferredSkills: ['Redis', 'Kafka', 'Docker'],
    description: 'Help scale our high-throughput checkout and inventory backend handling millions of monthly orders.',
    responsibilities: [
      'Develop scalable asynchronous order processing pipelines',
      'Write comprehensive unit and integration tests',
      'Monitor and tune database queries for low latency'
    ],
    eligibilityCriteria: {
      minCgpa: 6.0,
      allowedBranches: ['CSE', 'IT', 'ECE'],
      graduationYears: ['2025', '2026']
    },
    category: 'Backend & APIs',
    postedBy: 'user_demo_recruiter_01',
    isActive: true,
    applicantsCount: 29,
    postedDate: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000)
  },
  {
    _id: 'job_04',
    title: 'Junior Python & Data Analyst Intern',
    company: 'Cortex Analytics',
    logo: '📊',
    location: 'Hyderabad, India',
    type: 'Hybrid',
    employmentType: 'Internship',
    salaryRange: '₹35,000 - ₹50,000 / month',
    experienceLevel: 'Fresher / Entry',
    requiredSkills: ['Python', 'SQL', 'Data Analysis', 'Pandas'],
    preferredSkills: ['Machine Learning', 'Tableau', 'PowerBI'],
    description: 'Exciting internship for analytical minds passionate about transforming raw business telemetry into strategic actionable dashboards.',
    responsibilities: [
      'Extract and transform data from relational databases using SQL',
      'Perform exploratory data analysis and statistical validation in Python',
      'Present findings and visualization dashboards to stakeholders'
    ],
    eligibilityCriteria: {
      minCgpa: 6.0,
      allowedBranches: ['Any Graduate'],
      graduationYears: ['2026', '2027', '2028']
    },
    category: 'Data & Analytics',
    postedBy: 'user_demo_recruiter_01',
    isActive: true,
    applicantsCount: 47,
    postedDate: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000)
  },
  {
    _id: 'job_05',
    title: 'DevOps & Cloud Associate Engineer',
    company: 'Aether Cloud Infrastructure',
    logo: '🚀',
    location: 'Pune, India',
    type: 'Remote',
    employmentType: 'Full-time',
    salaryRange: '₹8,00,000 - ₹13,00,000 / yr',
    experienceLevel: 'Fresher / Entry',
    requiredSkills: ['Docker', 'Linux', 'Git & GitHub', 'AWS'],
    preferredSkills: ['Kubernetes', 'Terraform', 'CI/CD Pipelines'],
    description: 'Automate build pipelines, container orchestration, and multi-region cloud infrastructure for high-growth SaaS applications.',
    responsibilities: [
      'Construct automated GitHub Actions CI/CD deployment pipelines',
      'Manage containerized microservices deployments with Docker and Kubernetes',
      'Implement real-time alerting and Prometheus/Grafana dashboards'
    ],
    eligibilityCriteria: {
      minCgpa: 6.5,
      allowedBranches: ['CSE', 'IT', 'ECE'],
      graduationYears: ['2025', '2026']
    },
    category: 'Cloud & DevOps',
    postedBy: 'user_demo_recruiter_01',
    isActive: true,
    applicantsCount: 22,
    postedDate: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000)
  }
];

export const mockApplications = [
  {
    _id: 'app_01',
    userId: 'user_demo_student_01',
    jobId: 'job_01',
    jobDetails: mockJobs[0],
    status: 'Shortlisted',
    matchScore: 90,
    notes: 'Passed initial screening test. Technical interview scheduled for Friday at 3:00 PM.',
    interviewDate: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000),
    appliedDate: new Date(Date.now() - 6 * 24 * 60 * 60 * 1000),
    timeline: [
      { status: 'Applied', date: new Date(Date.now() - 6 * 24 * 60 * 60 * 1000), notes: 'Application submitted with ATS Resume' },
      { status: 'Under Review', date: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000), notes: 'Reviewed by FinPulse Talent Lead' },
      { status: 'Shortlisted', date: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000), notes: 'Shortlisted based on Career Twin skill overlap score (90%)' }
    ]
  },
  {
    _id: 'app_02',
    userId: 'user_demo_student_01',
    jobId: 'job_02',
    jobDetails: mockJobs[1],
    status: 'Interview Scheduled',
    matchScore: 100,
    notes: 'Coding round completed successfully. Round 2 System Design with Senior Staff Architect.',
    interviewDate: new Date(Date.now() + 1 * 24 * 60 * 60 * 1000),
    appliedDate: new Date(Date.now() - 8 * 24 * 60 * 60 * 1000),
    timeline: [
      { status: 'Applied', date: new Date(Date.now() - 8 * 24 * 60 * 60 * 1000), notes: 'Application submitted' },
      { status: 'Under Review', date: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000), notes: 'Resume verified' },
      { status: 'Shortlisted', date: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000), notes: 'Candidate ranked in top 5%' },
      { status: 'Interview Scheduled', date: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000), notes: 'Google Meet link generated' }
    ]
  },
  {
    _id: 'app_03',
    userId: 'user_demo_student_01',
    jobId: 'job_03',
    jobDetails: mockJobs[2],
    status: 'Applied',
    matchScore: 88,
    notes: 'Applied with customized Backend-focused resume.',
    appliedDate: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
    timeline: [
      { status: 'Applied', date: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000), notes: 'Application received' }
    ]
  },
  {
    _id: 'app_04',
    userId: 'user_demo_student_02',
    jobId: 'job_01',
    jobDetails: mockJobs[0],
    status: 'Under Review',
    matchScore: 82,
    notes: 'Strong UI portfolio and verified React badge.',
    appliedDate: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
    timeline: [
      { status: 'Applied', date: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000), notes: 'Application submitted with Modern ATS Resume' },
      { status: 'Under Review', date: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000), notes: 'Portfolio reviewed by Talent Lead' }
    ]
  },
  {
    _id: 'app_05',
    userId: 'user_demo_student_03',
    jobId: 'job_03',
    jobDetails: mockJobs[2],
    status: 'Shortlisted',
    matchScore: 76,
    notes: 'Solid Node.js fundamentals.',
    appliedDate: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
    timeline: [
      { status: 'Applied', date: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000), notes: 'Application submitted' },
      { status: 'Shortlisted', date: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000), notes: 'Moved to technical screen' }
    ]
  }
];

export const mockAssessments = [
  {
    _id: 'assess_js_01',
    skillTag: 'JavaScript',
    title: 'Modern JavaScript (ES6+) Core & Advanced',
    category: 'Languages',
    difficulty: 'Intermediate',
    description: 'Evaluate your mastery of closures, prototypes, event loops, promises, async/await, and modern ES6+ paradigms.',
    icon: '⚡',
    timeLimitMinutes: 10,
    passingScorePercentage: 70,
    questions: [
      {
        questionText: 'What will be the output of `console.log(typeof NaN)` in JavaScript?',
        options: ['"undefined"', '"number"', '"NaN"', '"object"'],
        correctIndex: 1,
        explanation: 'In JavaScript, NaN (Not-a-Number) is technically of type "number" per the IEEE 754 floating-point specification.'
      },
      {
        questionText: 'Which array method returns a brand new array containing only elements that satisfy a predicate?',
        options: ['forEach()', 'map()', 'filter()', 'reduce()'],
        correctIndex: 2,
        explanation: 'filter() creates a shallow copy of a portion of a given array, filtered down to just the elements that pass the test implemented by the provided function.'
      },
      {
        questionText: 'How does the JavaScript Event Loop handle microtasks (e.g. Promise callbacks) vs macrotasks (e.g. setTimeout)?',
        options: [
          'Macrotasks are executed before microtasks always',
          'All microtasks in the queue are executed immediately after the current script finishes, before the next macrotask',
          'Microtasks and macrotasks execute in alternating order',
          'Promises execute synchronously on the main thread'
        ],
        correctIndex: 1,
        explanation: 'Microtasks (Promises, queueMicrotask) have higher priority and will empty their entire queue before the event loop picks up the next macrotask (setTimeout, setInterval).'
      },
      {
        questionText: 'What is the purpose of the `bind()` method on a JavaScript function?',
        options: [
          'Calls the function immediately with given arguments',
          'Returns a new function with its `this` keyword permanently bound to the specified object',
          'Combines two functions into a single pipeline',
          'Stops the function from throwing runtime exceptions'
        ],
        correctIndex: 1,
        explanation: 'bind() creates a new function that, when called, has its this keyword set to the provided value.'
      },
      {
        questionText: 'Which statement correctly describes the difference between `let` and `var`?',
        options: [
          '`var` is block-scoped while `let` is function-scoped',
          '`let` is block-scoped and does not get hoisted with an initial value of undefined (temporal dead zone)',
          '`var` cannot be reassigned while `let` can be reassigned',
          'There is no difference in ES6'
        ],
        correctIndex: 1,
        explanation: '`let` is block-scoped and stays in the Temporal Dead Zone until initialized, whereas `var` is function-scoped and hoisted with undefined.'
      }
    ]
  },
  {
    _id: 'assess_react_01',
    skillTag: 'React',
    title: 'React Fundamentals, Hooks & Architecture',
    category: 'Frontend',
    difficulty: 'Intermediate',
    description: 'Test your understanding of JSX, state management, useEffect lifecycle, memoization, and component composition.',
    icon: '⚛️',
    timeLimitMinutes: 10,
    passingScorePercentage: 70,
    questions: [
      {
        questionText: 'What is the primary rule when using React Hooks?',
        options: [
          'Hooks must only be called inside loops and conditional statements',
          'Hooks can only be called at the top level of React function components or custom hooks',
          'Hooks must always be asynchronous',
          'Hooks must be declared inside class components'
        ],
        correctIndex: 1,
        explanation: 'Hooks must be called at the top level of function components to ensure consistent execution order across renders.'
      },
      {
        questionText: 'Why is the `key` prop required when rendering lists of elements in React?',
        options: [
          'To style individual elements with CSS',
          'To help React identify which items have changed, been added, or been removed during reconciliation',
          'To generate automatic HTML ids for accessibility',
          'To sort the list in alphabetical order'
        ],
        correctIndex: 1,
        explanation: 'Keys give elements a stable identity inside an array so React can diff and re-render only the updated DOM nodes.'
      },
      {
        questionText: 'When does `useEffect(fn, [])` with an empty dependency array execute?',
        options: [
          'On every single component render',
          'Only once, after the initial mount of the component',
          'Before the DOM is painted',
          'Only when the component is unmounted'
        ],
        correctIndex: 1,
        explanation: 'Passing an empty dependency array tells React that your effect does not depend on any props or state, so it only runs once after mount.'
      },
      {
        questionText: 'What is the purpose of `useCallback` hook in React?',
        options: [
          'To cache the return value of an expensive calculation',
          'To memoize a callback function instance between renders to prevent unnecessary child re-renders',
          'To trigger an API call on button click',
          'To create a global state variable'
        ],
        correctIndex: 1,
        explanation: 'useCallback returns a memoized version of the callback that only changes if one of the dependencies has changed.'
      },
      {
        questionText: 'What is the Virtual DOM in React?',
        options: [
          'A direct replacement for the browser DOM written in C++',
          'A lightweight JavaScript object representation of the real DOM kept in memory and synced via reconciliation',
          'A browser plugin for debugging React apps',
          'A server-side database cache'
        ],
        correctIndex: 1,
        explanation: 'The Virtual DOM is an in-memory representation of real DOM elements that React uses to compute the minimal set of DOM manipulations needed.'
      }
    ]
  },
  {
    _id: 'assess_node_01',
    skillTag: 'Node.js',
    title: 'Node.js, Express & Backend Architecture',
    category: 'Backend',
    difficulty: 'Intermediate',
    description: 'Verify your proficiency with Node streams, Express middleware, asynchronous patterns, and REST API design.',
    icon: '🟢',
    timeLimitMinutes: 10,
    passingScorePercentage: 70,
    questions: [
      {
        questionText: 'What is the function of Express middleware?',
        options: [
          'To compile JavaScript code into machine bytecode',
          'Functions that have access to request (req), response (res), and next() to execute code, mutate objects, or end the request-response cycle',
          'A database driver for MongoDB',
          'A client-side state router'
        ],
        correctIndex: 1,
        explanation: 'Middleware functions execute during the request-response lifecycle and can perform tasks like authentication, logging, and body parsing.'
      },
      {
        questionText: 'What does `process.nextTick()` do in Node.js?',
        options: [
          'Waits 1 millisecond before running the callback',
          'Defers the callback to the very front of the microtask queue, executing right after the current operation finishes',
          'Restarts the Node.js server process',
          'Schedules a recurring cron job'
        ],
        correctIndex: 1,
        explanation: 'process.nextTick() fires immediately after the current operation completes, before the event loop continues.'
      },
      {
        questionText: 'Which HTTP status code signifies that a resource was successfully created on the server?',
        options: ['200 OK', '201 Created', '204 No Content', '302 Found'],
        correctIndex: 1,
        explanation: 'HTTP 201 Created is the standard status code indicating that a new resource was successfully created via a POST request.'
      },
      {
        questionText: 'What is the role of `bcrypt` in backend authentication?',
        options: [
          'Encrypts network traffic over HTTPS',
          'Securely hashes passwords using salted one-way hashing to resist rainbow table and brute-force attacks',
          'Generates JSON Web Tokens',
          'Manages CORS headers'
        ],
        correctIndex: 1,
        explanation: 'Bcrypt is an adaptive cryptographic hash function designed specifically for secure password hashing with salts and work factors.'
      },
      {
        questionText: 'How should unhandled Promise rejections be managed in production Node.js apps?',
        options: [
          'Ignored, as Node.js automatically recovers',
          'Handled with try/catch blocks and global `process.on("unhandledRejection", ...)` listeners with logging and graceful termination',
          'By disabling async/await syntax',
          'By using setTimeout on every request'
        ],
        correctIndex: 1,
        explanation: 'Unhandled rejections cause silent failures or process crashes; they should be caught with proper error middleware and process-level handlers.'
      }
    ]
  },
  {
    _id: 'assess_python_01',
    skillTag: 'Python',
    title: 'Python Data Structures & Algorithmic Thinking',
    category: 'Languages',
    difficulty: 'Beginner',
    description: 'Assess your grasp of Pythonic idioms, list comprehensions, generators, decorators, and core data structures.',
    icon: '🐍',
    timeLimitMinutes: 8,
    passingScorePercentage: 70,
    questions: [
      {
        questionText: 'What is the time complexity of looking up a key in a Python `dict` on average?',
        options: ['O(n)', 'O(log n)', 'O(1)', 'O(n log n)'],
        correctIndex: 2,
        explanation: 'Python dictionaries are implemented as hash tables, providing average O(1) lookup time.'
      },
      {
        questionText: 'What does a Python generator function use instead of `return` to produce values lazily?',
        options: ['emit', 'yield', 'async', 'stream'],
        correctIndex: 1,
        explanation: 'The `yield` keyword suspends the function state and produces values one at a time on demand.'
      },
      {
        questionText: 'Which built-in structure stores only unique elements?',
        options: ['list', 'tuple', 'set', 'deque'],
        correctIndex: 2,
        explanation: 'A Python `set` is an unordered collection of unique hashable elements.'
      },
      {
        questionText: 'What is the output of `[x * 2 for x in range(3)]`?',
        options: ['[0, 2, 4]', '[2, 4, 6]', '[0, 1, 2]', '(0, 2, 4)'],
        correctIndex: 0,
        explanation: 'range(3) yields 0, 1, 2; multiplying each by 2 yields [0, 2, 4].'
      },
      {
        questionText: 'Which decorator ensures a method receives the class (`cls`) instead of an instance (`self`)?',
        options: ['@staticmethod', '@classmethod', '@property', '@abstractmethod'],
        correctIndex: 1,
        explanation: '@classmethod passes the class itself as the first argument (`cls`).'
      }
    ]
  },
  {
    _id: 'assess_docker_01',
    skillTag: 'Docker',
    title: 'Docker Containers & Cloud Deployment',
    category: 'Cloud & DevOps',
    difficulty: 'Advanced',
    description: 'Validate your understanding of multi-stage Dockerfiles, image layers, volumes, networking, and container orchestration.',
    icon: '🐳',
    timeLimitMinutes: 10,
    passingScorePercentage: 70,
    questions: [
      {
        questionText: 'Why are multi-stage builds used in a `Dockerfile`?',
        options: [
          'To run multiple OS kernels inside one container',
          'To keep final production images small by copying only build artifacts and discarding build-time dependencies',
          'To bypass Docker Hub rate limits',
          'To automatically scale replicas'
        ],
        correctIndex: 1,
        explanation: 'Multi-stage builds separate build dependencies from the minimal runtime image, shrinking image size and attack surface.'
      },
      {
        questionText: 'Which instruction in a Dockerfile sets the default command executed when a container starts (and can be overridden)?',
        options: ['RUN', 'COPY', 'CMD', 'FROM'],
        correctIndex: 2,
        explanation: 'CMD specifies the default runtime command, whereas RUN executes at image build time.'
      },
      {
        questionText: 'How do Docker containers persist data beyond the container lifecycle?',
        options: ['Environment variables', 'Docker Volumes or Bind Mounts', 'Container labels', 'EXPOSE ports'],
        correctIndex: 1,
        explanation: 'Volumes are managed by Docker and persist independently of container restarts or removal.'
      },
      {
        questionText: 'What does `docker compose up -d` do?',
        options: [
          'Deletes all containers',
          'Starts multi-container services defined in compose.yaml in detached background mode',
          'Downloads images without running them',
          'Opens a shell inside the host kernel'
        ],
        correctIndex: 1,
        explanation: 'The `-d` flag runs containers in detached mode in the background.'
      },
      {
        questionText: 'Which file prevents unnecessary files like `node_modules` from being sent to the Docker build context?',
        options: ['.gitignore', '.dockerignore', 'compose.yml', 'Dockerfile.lock'],
        correctIndex: 1,
        explanation: '.dockerignore excludes matching paths from the build context sent to the Docker daemon.'
      }
    ]
  }
];

export const mockAssessmentResults = [
  {
    _id: 'res_01',
    userId: 'user_demo_student_01',
    assessmentId: 'assess_js_01',
    skillTag: 'JavaScript',
    score: 5,
    totalQuestions: 5,
    percentage: 100,
    passed: true,
    durationSeconds: 115,
    pointsEarned: 120,
    takenAt: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000)
  },
  {
    _id: 'res_02',
    userId: 'user_demo_student_01',
    assessmentId: 'assess_react_01',
    skillTag: 'React',
    score: 5,
    totalQuestions: 5,
    percentage: 100,
    passed: true,
    durationSeconds: 132,
    pointsEarned: 110,
    takenAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)
  },
  {
    _id: 'res_02b',
    userId: 'user_demo_student_01',
    assessmentId: 'assess_node_01',
    skillTag: 'Node.js',
    score: 4,
    totalQuestions: 5,
    percentage: 80,
    passed: true,
    durationSeconds: 150,
    pointsEarned: 88,
    takenAt: new Date(Date.now() - 6 * 24 * 60 * 60 * 1000)
  },
  {
    _id: 'res_03',
    userId: 'user_demo_student_02',
    assessmentId: 'assess_react_01',
    skillTag: 'React',
    score: 5,
    totalQuestions: 5,
    percentage: 100,
    passed: true,
    durationSeconds: 145,
    pointsEarned: 110,
    takenAt: new Date(Date.now() - 6 * 24 * 60 * 60 * 1000)
  },
  {
    _id: 'res_04',
    userId: 'user_demo_student_02',
    assessmentId: 'assess_js_01',
    skillTag: 'JavaScript',
    score: 4,
    totalQuestions: 5,
    percentage: 80,
    passed: true,
    durationSeconds: 160,
    pointsEarned: 88,
    takenAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000)
  },
  {
    _id: 'res_05',
    userId: 'user_demo_student_03',
    assessmentId: 'assess_python_01',
    skillTag: 'Python',
    score: 5,
    totalQuestions: 5,
    percentage: 100,
    passed: true,
    durationSeconds: 98,
    pointsEarned: 110,
    takenAt: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000)
  },
  {
    _id: 'res_06',
    userId: 'user_demo_student_03',
    assessmentId: 'assess_node_01',
    skillTag: 'Node.js',
    score: 4,
    totalQuestions: 5,
    percentage: 80,
    passed: true,
    durationSeconds: 175,
    pointsEarned: 88,
    takenAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000)
  }
];
