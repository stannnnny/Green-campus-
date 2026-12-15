import type { ActivityEntry, MonitoringLog, TreeRecord, UserAccount } from '../types';
import { getBotanicalArt } from '../utils/campusHelpers';

export const DEMO_ACCOUNTS: UserAccount[] = [
  {
    id: 'USR-ADMIN-01',
    name: 'Dr. R. S. Deshmukh',
    email: 'admin@gcms.edu',
    password: 'Admin@123',
    role: 'Admin',
    department: 'Dept. of Information Technology, MGI-COET',
    badge: 'Campus Green Coordinator'
  },
  {
    id: 'USR-FAC-01',
    name: 'Prof. Snehal Kulkarni',
    email: 'faculty@gcms.edu',
    password: 'Faculty@123',
    role: 'Faculty',
    department: 'Dept. of Information Technology, MGI-COET',
    badge: 'Environmental Committee Faculty'
  },
  {
    id: 'USR-STU-01',
    name: 'Aarav Patil (TE-IT)',
    email: 'student@gcms.edu',
    password: 'Student@123',
    role: 'Student',
    department: 'B.E. Information Technology, MGI-COET',
    badge: 'NSS Eco-Volunteer'
  }
];

export const CAMPUS_LOCATIONS: string[] = [
  'IT Department Courtyard',
  'Main Academic Block Front Lawn',
  'Central Library Garden',
  'Boys & Girls Hostel Avenue',
  'Botanical & Medicinal Zone',
  'Sports Complex Perimeter',
  'MGI-COET Main Gate Boulevard',
  'Workshop & Cafeteria Plaza'
];

export const INITIAL_TREES: TreeRecord[] = [
  {
    id: 'GCMS-2026-001',
    name: 'Indian Banyan (Vad)',
    species: 'Ficus benghalensis',
    plantingDate: '2025-07-15',
    location: 'Main Academic Block Front Lawn',
    healthStatus: 'Healthy',
    waterFrequencyDays: 4,
    lastWatered: '2026-12-03',
    adoptedBy: 'Aarav Patil (TE-IT)',
    adopterDept: 'Information Technology',
    photo: getBotanicalArt(0),
    notes: 'National tree of India; thriving canopy with strong aerial roots.'
  },
  {
    id: 'GCMS-2026-002',
    name: 'Neem Tree (Kadulimb)',
    species: 'Azadirachta indica',
    plantingDate: '2025-08-02',
    location: 'IT Department Courtyard',
    healthStatus: 'Healthy',
    waterFrequencyDays: 5,
    lastWatered: '2026-12-02',
    adoptedBy: 'Ananya Joshi (SE-IT)',
    adopterDept: 'Information Technology',
    photo: getBotanicalArt(1),
    notes: 'Medicinal shade tree near IT lab wing; pest-resistant foliage.'
  },
  {
    id: 'GCMS-2026-003',
    name: 'Peepal Tree',
    species: 'Ficus religiosa',
    plantingDate: '2025-06-05',
    location: 'Central Library Garden',
    healthStatus: 'Needs Water',
    waterFrequencyDays: 3,
    lastWatered: '2026-11-29',
    adoptedBy: '',
    adopterDept: '',
    photo: getBotanicalArt(2),
    notes: 'Planted on World Environment Day; topsoil moisture slightly low.'
  },
  {
    id: 'GCMS-2026-004',
    name: 'Ashoka Tree',
    species: 'Saraca asoca',
    plantingDate: '2025-09-12',
    location: 'MGI-COET Main Gate Boulevard',
    healthStatus: 'Healthy',
    waterFrequencyDays: 3,
    lastWatered: '2026-12-04',
    adoptedBy: 'Rohan Wankhede (BE-IT)',
    adopterDept: 'Information Technology',
    photo: getBotanicalArt(3),
    notes: 'Evergreen ornamental avenue tree along entrance pathway.'
  },
  {
    id: 'GCMS-2026-005',
    name: 'Gulmohar (Flame Tree)',
    species: 'Delonix regia',
    plantingDate: '2025-07-22',
    location: 'Sports Complex Perimeter',
    healthStatus: 'Attention Required',
    waterFrequencyDays: 3,
    lastWatered: '2026-11-30',
    adoptedBy: 'Priya Deshmukh (TE-CSE)',
    adopterDept: 'Computer Science',
    photo: getBotanicalArt(0),
    notes: 'Minor leaf yellowing observed on lower branches; organic compost added.'
  },
  {
    id: 'GCMS-2026-006',
    name: 'Mango Tree (Amba)',
    species: 'Mangifera indica',
    plantingDate: '2025-08-15',
    location: 'Boys & Girls Hostel Avenue',
    healthStatus: 'Healthy',
    waterFrequencyDays: 4,
    lastWatered: '2026-12-03',
    adoptedBy: '',
    adopterDept: '',
    photo: getBotanicalArt(1),
    notes: 'Alphonso sapling planted during Independence Day plantation drive.'
  },
  {
    id: 'GCMS-2026-007',
    name: 'Amla (Indian Gooseberry)',
    species: 'Phyllanthus emblica',
    plantingDate: '2025-10-02',
    location: 'Botanical & Medicinal Zone',
    healthStatus: 'Critical',
    waterFrequencyDays: 2,
    lastWatered: '2026-11-28',
    adoptedBy: '',
    adopterDept: '',
    photo: getBotanicalArt(2),
    notes: 'Needs immediate mulching, deep watering, and protective tree guard.'
  },
  {
    id: 'GCMS-2026-008',
    name: 'Jamun (Black Plum)',
    species: 'Syzygium cumini',
    plantingDate: '2025-07-28',
    location: 'Workshop & Cafeteria Plaza',
    healthStatus: 'Healthy',
    waterFrequencyDays: 4,
    lastWatered: '2026-12-04',
    adoptedBy: 'Siddharth Kale (SE-IT)',
    adopterDept: 'Information Technology',
    photo: getBotanicalArt(3),
    notes: 'Healthy trunk girth growth; provides dense shade near cafeteria.'
  }
];

export const INITIAL_MONITORING: MonitoringLog[] = [
  {
    id: 'MON-101',
    treeId: 'GCMS-2026-001',
    treeName: 'Indian Banyan (Vad)',
    date: '2026-12-03',
    status: 'Healthy',
    remarks: 'New emerald leaves sprouting; trunk guard intact and soil moist.',
    updatedBy: 'Aarav Patil (TE-IT)',
    role: 'Student',
    photo: getBotanicalArt(0)
  },
  {
    id: 'MON-102',
    treeId: 'GCMS-2026-005',
    treeName: 'Gulmohar (Flame Tree)',
    date: '2026-12-01',
    status: 'Attention Required',
    remarks: 'Noticed slight chlorosis on lower leaves. Recommended neem oil spray & vermicompost.',
    updatedBy: 'Prof. Snehal Kulkarni',
    role: 'Faculty',
    photo: getBotanicalArt(1)
  },
  {
    id: 'MON-103',
    treeId: 'GCMS-2026-007',
    treeName: 'Amla (Indian Gooseberry)',
    date: '2026-11-30',
    status: 'Critical',
    remarks: 'Dry soil due to sunny spell; requires urgent irrigation and organic mulch.',
    updatedBy: 'Dr. R. S. Deshmukh',
    role: 'Admin',
    photo: getBotanicalArt(2)
  }
];

export const INITIAL_ACTIVITIES: ActivityEntry[] = [
  {
    id: 'ACT-1',
    type: 'water',
    title: 'Watering Completed for Ashoka Tree',
    detail: 'GCMS-2026-004 watered at MGI-COET Main Gate Boulevard',
    user: 'Rohan Wankhede',
    time: '2 hours ago'
  },
  {
    id: 'ACT-2',
    type: 'monitor',
    title: 'Health Inspection Logged: Indian Banyan',
    detail: 'Status verified as Healthy with strong canopy expansion',
    user: 'Aarav Patil (TE-IT)',
    time: '1 day ago'
  },
  {
    id: 'ACT-3',
    type: 'adopt',
    title: 'New Tree Adoption Registered',
    detail: 'Siddharth Kale adopted Jamun (GCMS-2026-008)',
    user: 'Siddharth Kale',
    time: '2 days ago'
  },
  {
    id: 'ACT-4',
    type: 'alert',
    title: 'Care Alert Flagged: Amla Sapling',
    detail: 'GCMS-2026-007 marked Critical — urgent watering queued',
    user: 'Dr. R. S. Deshmukh',
    time: '3 days ago'
  }
];
