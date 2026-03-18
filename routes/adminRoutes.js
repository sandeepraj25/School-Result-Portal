const express = require('express');
const { body } = require('express-validator');
const multer = require('multer');
const path = require('path');

const { adminAuth } = require('../middleware/auth');
const adminAuthController = require('../controllers/adminAuthController');
const adminDashboardController = require('../controllers/adminDashboardController');
const adminResultController = require('../controllers/adminResultController');
const adminSettingsController = require('../controllers/adminSettingsController');

const router = express.Router();

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 5 * 1024 * 1024,
  },
});

const logoStorage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, path.join(__dirname, '..', 'uploads')),
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname || '').toLowerCase();
    cb(null, `school_logo_${Date.now()}${ext || '.png'}`);
  },
});

const logoUpload = multer({
  storage: logoStorage,
  limits: {
    fileSize: 10 * 1024 * 1024,
  },
});

router.get('/login', adminAuthController.getLogin);
router.post(
  '/login',
  [
    body('email').isEmail().withMessage('Valid email is required'),
    body('password').isLength({ min: 6 }).withMessage('Password is required'),
  ],
  adminAuthController.postLogin
);
router.get('/logout', adminAuthController.logout);

router.get('/dashboard', adminAuth, adminDashboardController.getDashboard);

router.get('/settings', adminAuth, adminSettingsController.getSettingsPage);
router.post(
  '/settings',
  adminAuth,
  logoUpload.fields([
    { name: 'schoolLogo', maxCount: 1 },
    { name: 'slider1Photo1', maxCount: 1 },
    { name: 'slider1Photo2', maxCount: 1 },
    { name: 'slider1Photo3', maxCount: 1 },
    { name: 'slider2Photo1', maxCount: 1 },
    { name: 'slider2Photo2', maxCount: 1 },
    { name: 'slider2Photo3', maxCount: 1 },
    { name: 'slider3Photo1', maxCount: 1 },
    { name: 'slider3Photo2', maxCount: 1 },
    { name: 'slider3Photo3', maxCount: 1 },
  ]),
  adminSettingsController.postSettingsPage
);

router.get('/results', adminAuth, adminResultController.listResults);
router.get('/results/template', adminAuth, adminResultController.downloadExcelTemplate);
router.post(
  '/results/import',
  adminAuth,
  upload.single('excel'),
  adminResultController.importFromExcel
);
router.get('/results/create', adminAuth, adminResultController.getCreate);
router.post(
  '/results/create',
  adminAuth,
  [
    body('name').trim().notEmpty().withMessage('Student name is required'),
    body('rollNumber').trim().notEmpty().withMessage('Roll Number is required'),
    body('class').trim().notEmpty().withMessage('Class is required'),
    body('dob').notEmpty().withMessage('Date of Birth is required'),
    body('fatherName').trim().notEmpty().withMessage('Father Name is required'),
    body('examSession').trim().notEmpty().withMessage('Exam Session is required'),
  ],
  adminResultController.postCreate
);

router.get('/results/:id/edit', adminAuth, adminResultController.getEdit);
router.post(
  '/results/:id/edit',
  adminAuth,
  [
    body('name').trim().notEmpty().withMessage('Student name is required'),
    body('rollNumber').trim().notEmpty().withMessage('Roll Number is required'),
    body('class').trim().notEmpty().withMessage('Class is required'),
    body('dob').notEmpty().withMessage('Date of Birth is required'),
    body('fatherName').trim().notEmpty().withMessage('Father Name is required'),
    body('examSession').trim().notEmpty().withMessage('Exam Session is required'),
  ],
  adminResultController.postEdit
);

router.post('/results/:id/delete', adminAuth, adminResultController.postDelete);

module.exports = router;
