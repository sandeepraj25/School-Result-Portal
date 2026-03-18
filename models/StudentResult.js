const mongoose = require('mongoose');

const subjectSchema = new mongoose.Schema(
  {
    code: { type: String, required: true, trim: true },
    marks: { type: Number, required: true, min: 0 },
    maxMarks: { type: Number, required: true, min: 1 },
  },
  { _id: false }
);

const studentResultSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    rollNumber: { type: String, required: true, unique: true, trim: true },
    class: { type: String, required: true, trim: true },
    dob: { type: Date, required: true },
    fatherName: { type: String, required: true, trim: true },
    examSession: { type: String, required: true, trim: true },
    subjects: { type: [subjectSchema], default: [] },
    totalMarks: { type: Number, required: true, min: 0 },
    percentage: { type: Number, required: true, min: 0, max: 100 },
    division: { type: String, required: true },
    status: { type: String, required: true },
    pdfPath: { type: String, default: '' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('StudentResult', studentResultSchema);
