const dotenv = require('dotenv');

const connectDB = require('../config/db');
const Admin = require('../models/Admin');
const Settings = require('../models/Settings');
const StudentResult = require('../models/StudentResult');
const { calcResult } = require('./calcResult');

dotenv.config();

const seed = async () => {
  await connectDB();

  const adminEmail = (process.env.ADMIN_EMAIL || 'admin@example.com').toLowerCase();
  const adminPassword = process.env.ADMIN_PASSWORD || 'Admin@123456';

  const existingAdmin = await Admin.findOne({ email: adminEmail });
  if (!existingAdmin) {
    await Admin.create({ email: adminEmail, password: adminPassword });
  }

  const existingSettings = await Settings.findOne();
  if (!existingSettings) {
    await Settings.create({
      schoolName: 'IGNOU STYLE SCHOOL',
      schoolAddress: '',
      schoolEstText: '',
      slider1Students: [
        { name: 'Topper A', percentage: '98.5%', photo: '' },
        { name: 'Topper B', percentage: '98.2%', photo: '' },
        { name: 'Topper C', percentage: '97.8%', photo: '' },
      ],
      slider2Students: [
        { name: 'Student D', percentage: '95.0%', photo: '' },
        { name: 'Student E', percentage: '94.2%', photo: '' },
        { name: 'Student F', percentage: '93.7%', photo: '' },
      ],
      slider3Students: [
        { name: 'Student', className: 'Class X', percentage: '98%', passStatus: 'Pass 2025', photo: '' },
        { name: 'Student', className: 'Class XI', percentage: '96%', passStatus: 'Pass 2025', photo: '' },
        { name: 'Student', className: 'Class XII', percentage: '97%', passStatus: 'Pass 2025', photo: '' },
      ],
      announcements: [
        {
          title: 'Result Dates',
          description: 'Annual examination results will be declared soon. Stay tuned for updates.',
        },
        {
          title: 'Re-evaluation Notice',
          description: 'Students can apply for re-evaluation within 15 days of result declaration.',
        },
        {
          title: 'Merit List',
          description: 'Merit list will be displayed on the school notice board after result declaration.',
        },
      ],
      footerText: '© School Result Portal',
      headerColor: '#0d6efd',
      watermarkEnabled: false,
      disclaimerText:
        'Disclaimer: This result is for immediate information only and cannot be treated as an original document.',
    });
  }

  const existingResult = await StudentResult.findOne({ rollNumber: '100001' });
  if (!existingResult) {
    const subjects = [
      { code: 'ENG-101', marks: 62, maxMarks: 100 },
      { code: 'MAT-101', marks: 55, maxMarks: 100 },
      { code: 'SCI-101', marks: 48, maxMarks: 100 },
      { code: 'HIS-101', marks: 71, maxMarks: 100 },
    ];

    const { totalMarks, percentage, division, status } = calcResult(subjects);

    await StudentResult.create({
      name: 'Sample Student',
      rollNumber: '100001',
      class: '10',
      dob: new Date('2008-01-15T00:00:00.000Z'),
      fatherName: 'Sample Father',
      examSession: 'March 2026',
      subjects,
      totalMarks,
      percentage,
      division,
      status,
    });
  }

  process.exit(0);
};

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});
