const mongoose = require('mongoose');

const sliderStudentSchema = new mongoose.Schema(
  {
    name: { type: String, default: '' },
    photo: { type: String, default: '' },
    percentage: { type: String, default: '' },
    className: { type: String, default: '' },
    passStatus: { type: String, default: '' },
  },
  { _id: false }
);

const announcementSchema = new mongoose.Schema(
  {
    title: { type: String, default: '' },
    description: { type: String, default: '' },
  },
  { _id: false }
);

const settingsSchema = new mongoose.Schema(
  {
    schoolName: { type: String, default: 'SCHOOL NAME' },
    schoolAddress: { type: String, default: '' },
    schoolEstText: { type: String, default: '' },
    schoolLogo: { type: String, default: '' },
    slider1Students: { type: [sliderStudentSchema], default: [] },
    slider2Students: { type: [sliderStudentSchema], default: [] },
    slider3Students: { type: [sliderStudentSchema], default: [] },
    announcements: { type: [announcementSchema], default: [] },
    footerText: { type: String, default: '© School Result Portal' },
    headerColor: { type: String, default: '#0d6efd' },
    disclaimerText: {
      type: String,
      default:
        'Disclaimer: This result is for immediate information only and cannot be treated as an original document.',
    },
    watermarkEnabled: { type: Boolean, default: false },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Settings', settingsSchema);
