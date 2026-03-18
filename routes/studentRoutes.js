const express = require('express');
const { body } = require('express-validator');

const { studentSearchLimiter } = require('../middleware/rateLimiters');
const studentController = require('../controllers/studentController');

const router = express.Router();

router.get('/', (req, res) => res.redirect('/result'));
router.get('/result', studentController.getSearch);

router.post(
  '/result',
  studentSearchLimiter,
  [
    body('rollNumber').trim().notEmpty().withMessage('Roll Number is required'),
    body('dob').notEmpty().withMessage('Date of Birth is required'),
    body('fatherName').trim().notEmpty().withMessage('Father Name is required'),
  ],
  studentController.postSearch
);

module.exports = router;
