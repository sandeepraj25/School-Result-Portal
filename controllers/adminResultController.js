const { validationResult } = require('express-validator');
const XLSX = require('xlsx');

const StudentResult = require('../models/StudentResult');
const { calcResult } = require('../utils/calcResult');

const EXCEL_TEMPLATE_COLUMNS = [
  'name',
  'rollNumber',
  'class',
  'dob',
  'fatherName',
  'examSession',
  'subject1Code',
  'subject1Marks',
  'subject1MaxMarks',
  'subject2Code',
  'subject2Marks',
  'subject2MaxMarks',
  'subject3Code',
  'subject3Marks',
  'subject3MaxMarks',
  'subject4Code',
  'subject4Marks',
  'subject4MaxMarks',
  'subject5Code',
  'subject5Marks',
  'subject5MaxMarks',
  'subject6Code',
  'subject6Marks',
  'subject6MaxMarks',
];

const normalizeHeader = (h) => String(h || '').trim();

const escapeRegex = (s) => String(s).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const parseSubjects = (body) => {
  const codes = [].concat(body.code || []);
  const marksArr = [].concat(body.marks || []);
  const maxArr = [].concat(body.maxMarks || []);

  const subjects = [];
  for (let i = 0; i < codes.length; i += 1) {
    const code = String(codes[i] || '').trim();
    if (!code) continue;
    const marks = Number(marksArr[i]);
    const maxMarks = Number(maxArr[i]);
    if (!Number.isFinite(marks) || !Number.isFinite(maxMarks)) continue;
    subjects.push({ code, marks, maxMarks });
  }
  return subjects;
};

const listResults = async (req, res, next) => {
  try {
    const page = Math.max(parseInt(req.query.page || '1', 10), 1);
    const limit = 10;
    const skip = (page - 1) * limit;

    const [total, results] = await Promise.all([
      StudentResult.countDocuments(),
      StudentResult.find().sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
    ]);

    const totalPages = Math.max(Math.ceil(total / limit), 1);

    return res.render('admin/results_list', {
      results,
      pagination: { page, totalPages, total },
      message: req.query.message || '',
      error: req.query.error || '',
    });
  } catch (e) {
    return next(e);
  }
};

const downloadExcelTemplate = async (req, res, next) => {
  try {
    const sampleRow = {
      name: 'Student Name',
      rollNumber: 'R001',
      class: '10',
      dob: '2008-01-31',
      fatherName: 'Father Name',
      examSession: '2025-26',
      subject1Code: 'ENG',
      subject1Marks: 78,
      subject1MaxMarks: 100,
      subject2Code: 'MATH',
      subject2Marks: 88,
      subject2MaxMarks: 100,
    };

    const ws = XLSX.utils.json_to_sheet([sampleRow], { header: EXCEL_TEMPLATE_COLUMNS });
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Results');

    const buffer = XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' });

    res.setHeader(
      'Content-Disposition',
      'attachment; filename="student_results_template.xlsx"'
    );
    res.setHeader(
      'Content-Type',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
    );

    return res.send(buffer);
  } catch (e) {
    return next(e);
  }
};

const importFromExcel = async (req, res, next) => {
  try {
    if (!req.file || !req.file.buffer) {
      return res.redirect('/admin/results?error=' + encodeURIComponent('Excel file is required'));
    }

    const workbook = XLSX.read(req.file.buffer, { type: 'buffer' });
    const sheetName = workbook.SheetNames && workbook.SheetNames[0];
    if (!sheetName) {
      return res.redirect('/admin/results?error=' + encodeURIComponent('Excel sheet not found'));
    }

    const sheet = workbook.Sheets[sheetName];

    const rows2d = XLSX.utils.sheet_to_json(sheet, {
      header: 1,
      raw: false,
      defval: '',
      blankrows: false,
    });

    if (!rows2d || rows2d.length < 2) {
      return res.redirect(
        '/admin/results?error=' + encodeURIComponent('Excel must include a header row and at least one data row')
      );
    }

    const headerRow = (rows2d[0] || []).map(normalizeHeader);
    const expected = EXCEL_TEMPLATE_COLUMNS;

    const headerOk =
      headerRow.length === expected.length && headerRow.every((h, idx) => h === expected[idx]);

    if (!headerOk) {
      return res.redirect(
        '/admin/results?error=' +
          encodeURIComponent(
            'Invalid template. Please download the template and keep the same column order and names.'
          )
      );
    }

    const dataRows = XLSX.utils.sheet_to_json(sheet, {
      raw: false,
      defval: '',
      blankrows: false,
    });

    if (!dataRows || !dataRows.length) {
      return res.redirect('/admin/results?error=' + encodeURIComponent('No data rows found in Excel'));
    }

    const errors = [];
    let imported = 0;

    for (let i = 0; i < dataRows.length; i += 1) {
      const r = dataRows[i] || {};
      const rowNumber = i + 2;

      const name = String(r.name || '').trim();
      const rollNumber = String(r.rollNumber || '').trim();
      const className = String(r.class || '').trim();
      const fatherName = String(r.fatherName || '').trim();
      const examSession = String(r.examSession || '').trim();
      const dobStr = String(r.dob || '').trim();

      if (!name || !rollNumber || !className || !fatherName || !examSession || !dobStr) {
        errors.push(`Row ${rowNumber}: Missing required fields (name, rollNumber, class, dob, fatherName, examSession)`);
        continue;
      }

      const dob = new Date(dobStr);
      if (Number.isNaN(dob.getTime())) {
        errors.push(`Row ${rowNumber}: Invalid dob. Use YYYY-MM-DD`);
        continue;
      }

      const subjects = [];
      for (let s = 1; s <= 6; s += 1) {
        const code = String(r[`subject${s}Code`] || '').trim();
        if (!code) continue;

        const marks = Number(r[`subject${s}Marks`]);
        const maxMarks = Number(r[`subject${s}MaxMarks`]);

        if (!Number.isFinite(marks) || !Number.isFinite(maxMarks)) {
          errors.push(`Row ${rowNumber}: Invalid marks/maxMarks for subject${s}`);
          continue;
        }

        subjects.push({ code, marks, maxMarks });
      }

      if (!subjects.length) {
        errors.push(`Row ${rowNumber}: At least one subject is required`);
        continue;
      }

      const { totalMarks, percentage, division, status } = calcResult(subjects);

      try {
        await StudentResult.findOneAndUpdate(
          { rollNumber },
          {
            name,
            rollNumber,
            class: className,
            dob,
            fatherName,
            examSession,
            subjects,
            totalMarks,
            percentage,
            division,
            status,
          },
          { upsert: true, new: true, runValidators: true, setDefaultsOnInsert: true }
        );
        imported += 1;
      } catch (e) {
        if (e && e.code === 11000) {
          errors.push(`Row ${rowNumber}: Duplicate rollNumber`);
          continue;
        }
        errors.push(`Row ${rowNumber}: Failed to import (${e.message || 'unknown error'})`);
      }
    }

    if (errors.length) {
      const msg = `Imported ${imported} row(s). Errors: ${errors.slice(0, 5).join(' | ')}`;
      return res.redirect('/admin/results?error=' + encodeURIComponent(msg));
    }

    return res.redirect(
      '/admin/results?message=' + encodeURIComponent(`Successfully imported ${imported} row(s) from Excel`)
    );
  } catch (e) {
    return next(e);
  }
};

const getCreate = async (req, res) => {
  return res.render('admin/result_form', {
    mode: 'create',
    errors: [],
    values: {},
  });
};

const postCreate = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).render('admin/result_form', {
        mode: 'create',
        errors: errors.array(),
        values: req.body,
      });
    }

    const subjects = parseSubjects(req.body);
    const { totalMarks, percentage, division, status } = calcResult(subjects);

    await StudentResult.create({
      name: req.body.name,
      rollNumber: req.body.rollNumber,
      class: req.body.class,
      dob: new Date(req.body.dob),
      fatherName: req.body.fatherName,
      examSession: req.body.examSession,
      subjects,
      totalMarks,
      percentage,
      division,
      status,
    });

    return res.redirect('/admin/results');
  } catch (e) {
    if (e && e.code === 11000) {
      return res.status(400).render('admin/result_form', {
        mode: 'create',
        errors: [{ msg: 'Roll Number already exists' }],
        values: req.body,
      });
    }
    return next(e);
  }
};

const getEdit = async (req, res, next) => {
  try {
    const result = await StudentResult.findById(req.params.id).lean();
    if (!result) {
      res.status(404);
      throw new Error('Result not found');
    }

    const values = {
      ...result,
      dob: result.dob ? new Date(result.dob).toISOString().slice(0, 10) : '',
    };

    return res.render('admin/result_form', {
      mode: 'edit',
      errors: [],
      values,
    });
  } catch (e) {
    return next(e);
  }
};

const postEdit = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).render('admin/result_form', {
        mode: 'edit',
        errors: errors.array(),
        values: { ...req.body, _id: req.params.id },
      });
    }

    const subjects = parseSubjects(req.body);
    const { totalMarks, percentage, division, status } = calcResult(subjects);

    const updated = await StudentResult.findByIdAndUpdate(
      req.params.id,
      {
        name: req.body.name,
        rollNumber: req.body.rollNumber,
        class: req.body.class,
        dob: new Date(req.body.dob),
        fatherName: req.body.fatherName,
        examSession: req.body.examSession,
        subjects,
        totalMarks,
        percentage,
        division,
        status,
      },
      { new: true, runValidators: true }
    );

    if (!updated) {
      res.status(404);
      throw new Error('Result not found');
    }

    return res.redirect('/admin/results');
  } catch (e) {
    if (e && e.code === 11000) {
      return res.status(400).render('admin/result_form', {
        mode: 'edit',
        errors: [{ msg: 'Roll Number already exists' }],
        values: { ...req.body, _id: req.params.id },
      });
    }
    return next(e);
  }
};

const postDelete = async (req, res, next) => {
  try {
    await StudentResult.findByIdAndDelete(req.params.id);
    return res.redirect('/admin/results');
  } catch (e) {
    return next(e);
  }
};

module.exports = {
  listResults,
  downloadExcelTemplate,
  importFromExcel,
  getCreate,
  postCreate,
  getEdit,
  postEdit,
  postDelete,
};
