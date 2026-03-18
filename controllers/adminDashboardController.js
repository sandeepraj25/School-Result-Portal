const StudentResult = require('../models/StudentResult');

const getDashboard = async (req, res, next) => {
  try {
    const totalResults = await StudentResult.countDocuments();
    const totalStudents = await StudentResult.distinct('rollNumber').then((r) => r.length);

    const passCount = await StudentResult.countDocuments({ status: 'PASS' });
    const failCount = await StudentResult.countDocuments({ status: 'FAIL' });

    const recentUploads = await StudentResult.find()
      .sort({ createdAt: -1 })
      .limit(5)
      .lean();

    return res.render('admin/dashboard', {
      stats: { totalStudents, totalResults, passCount, failCount },
      recentUploads,
    });
  } catch (e) {
    return next(e);
  }
};

module.exports = { getDashboard };
