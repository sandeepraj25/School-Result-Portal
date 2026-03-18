const { validationResult } = require('express-validator');

const StudentResult = require('../models/StudentResult');

const getSearch = async (req, res) => {
  return res.render('student/search', {
    errors: [],
    values: {},
  });
};

const postSearch = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).render('student/search', {
        errors: errors.array(),
        values: {
          rollNumber: req.body.rollNumber || '',
          dob: req.body.dob || '',
          fatherName: req.body.fatherName || '',
        },
      });
    }

    const rollNumber = String(req.body.rollNumber).trim();
    const fatherName = String(req.body.fatherName).trim();
    const dobInput = new Date(req.body.dob);

    const start = new Date(dobInput);
    start.setHours(0, 0, 0, 0);
    const end = new Date(dobInput);
    end.setHours(23, 59, 59, 999);

    const result = await StudentResult.findOne({
      rollNumber,
      dob: { $gte: start, $lte: end },
      fatherName: { $regex: new RegExp(`^${fatherName.replace(/[.*+?^${}()|[\\]\\]/g, '\\$&')}$`, 'i') },
    }).lean();

    if (!result) {
      return res.status(401).render('student/search', {
        errors: [{ msg: 'Invalid Credentials' }],
        values: { rollNumber, dob: req.body.dob, fatherName },
      });
    }

    return res.render('student/result', {
      result,
      today: new Date(),
    });
  } catch (e) {
    return next(e);
  }
};

module.exports = { getSearch, postSearch };
