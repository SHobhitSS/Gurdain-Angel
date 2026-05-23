// Mock data for dashboard

export const MOCK_CHILDREN = [
  {
    id: 1,
    name: 'Rahul Kumar',
    age: 8,
    gender: 'Male',
    lastSeen: '2024-01-15',
    location: 'Delhi, India',
    status: 'Missing',
    description: 'Last seen wearing blue shirt and jeans near school gate',
    image: null, // Will use placeholder
  },
  {
    id: 2,
    name: 'Priya Sharma',
    age: 6,
    gender: 'Female',
    lastSeen: '2024-01-14',
    location: 'Mumbai, India',
    status: 'Missing',
    description: 'Missing from local park during evening hours',
    image: null,
  },
  {
    id: 3,
    name: 'Arjun Patel',
    age: 10,
    gender: 'Male',
    lastSeen: '2024-01-13',
    location: 'Bangalore, India',
    status: 'Found',
    description: 'Found safe and reunited with family',
    image: null,
  },
  {
    id: 4,
    name: 'Sneha Reddy',
    age: 7,
    gender: 'Female',
    lastSeen: '2024-01-12',
    location: 'Hyderabad, India',
    status: 'Missing',
    description: 'Last seen near residential area, wearing pink dress',
    image: null,
  },
  {
    id: 5,
    name: 'Vikram Singh',
    age: 9,
    gender: 'Male',
    lastSeen: '2024-01-11',
    location: 'Pune, India',
    status: 'Found',
    description: 'Found by community member and safely returned',
    image: null,
  },
  {
    id: 6,
    name: 'Ananya Das',
    age: 5,
    gender: 'Female',
    lastSeen: '2024-01-10',
    location: 'Kolkata, India',
    status: 'Missing',
    description: 'Missing from home, last seen playing in courtyard',
    image: null,
  },
];

export const DASHBOARD_STATS = {
  totalReported: 1247,
  totalFound: 892,
  activeCases: 355,
  successRate: 71.5,
  communityMembers: 5432,
  responseTime: '2.5 hours',
};

export const FAQ_DATA = [
  {
    id: 1,
    question: 'How does the child safety platform work?',
    answer: 'Our platform connects parents, community members, and authorities to quickly report and locate missing children. When a child is reported missing, our AI system matches the report with found child reports and alerts nearby community members.',
  },
  {
    id: 2,
    question: 'How can I report a missing child?',
    answer: 'To report a missing child, log in to your account, go to the "Report Missing Child" section, fill in the child\'s details including name, age, photo, and last known location. The system will immediately alert nearby community members and authorities.',
  },
  {
    id: 3,
    question: 'What should I do if I find a lost child?',
    answer: 'If you find a lost child, immediately go to the "Report Found Child" section, upload the child\'s photo and location. Our AI will automatically match it with missing child reports. Also, contact local authorities and child helpline (1098).',
  },
  {
    id: 4,
    question: 'Is my personal information safe?',
    answer: 'Yes, we take data privacy very seriously. All personal information is encrypted and stored securely. We only share necessary information with authorized personnel and community members involved in the search.',
  },
  {
    id: 5,
    question: 'How quickly does the system respond?',
    answer: 'Our system processes reports instantly and sends alerts to nearby community members within minutes. The average response time for our community is 2.5 hours, which is significantly faster than traditional methods.',
  },
  {
    id: 6,
    question: 'Can I volunteer to help?',
    answer: 'Absolutely! Community involvement is crucial for child safety. You can join as a community member to receive alerts about missing children in your area. The more people involved, the faster we can locate missing children.',
  },
  {
    id: 7,
    question: 'What emergency numbers should I know?',
    answer: 'Important emergency numbers: Childline (1098), Police (100), Women & Child Helpline (181). Always contact these numbers immediately in case of a missing child emergency.',
  },
];
