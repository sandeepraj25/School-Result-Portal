const Settings = require('../models/Settings');

const getUploadedFilename = (files, field) => {
  if (!files || !files[field] || !files[field][0]) return '';
  return files[field][0].filename || '';
};

const buildSliderStudents = ({ existing, body, files, prefix, includeInfoFields }) => {
  const arr = Array.isArray(existing) ? existing : [];
  const out = [0, 1, 2].map((i) => {
    const n = i + 1;
    const current = arr[i] || {};
    const photoField = `${prefix}Photo${n}`;
    const uploaded = getUploadedFilename(files, photoField);

    const next = {
      name: String(body[`${prefix}Name${n}`] || current.name || '').trim(),
      percentage: String(body[`${prefix}Percentage${n}`] || current.percentage || '').trim(),
      photo: uploaded || current.photo || '',
    };

    if (includeInfoFields) {
      next.className = String(body[`${prefix}ClassName${n}`] || current.className || '').trim();
      next.passStatus = String(body[`${prefix}PassStatus${n}`] || current.passStatus || '').trim();
    }

    return next;
  });

  return out;
};

const buildAnnouncements = ({ existing, body, count }) => {
  const arr = Array.isArray(existing) ? existing : [];
  const out = [];
  for (let i = 0; i < count; i++) {
    const n = i + 1;
    const current = arr[i] || {};
    const title = String(body[`announcementTitle${n}`] || current.title || '').trim();
    const description = String(body[`announcementDescription${n}`] || current.description || '').trim();
    if (!title && !description) continue;
    out.push({ title, description });
  }
  return out;
};

const getSettingsPage = async (req, res, next) => {
  try {
    let settings = await Settings.findOne().lean();
    if (!settings) {
      const created = await Settings.create({});
      settings = created.toObject();
    }

    return res.render('admin/settings', {
      errors: [],
      message: req.query.message || '',
      values: settings,
    });
  } catch (e) {
    return next(e);
  }
};

const postSettingsPage = async (req, res, next) => {
  try {
    const existing = await Settings.findOne();
    const update = {
      schoolName: String(req.body.schoolName || '').trim(),
      schoolAddress: String(req.body.schoolAddress || '').trim(),
      schoolEstText: String(req.body.schoolEstText || '').trim(),
      headerColor: String(req.body.headerColor || '').trim() || '#0d6efd',
      footerText: String(req.body.footerText || '').trim(),
      disclaimerText: String(req.body.disclaimerText || '').trim(),
    };

    const schoolLogoUploaded = getUploadedFilename(req.files, 'schoolLogo');
    if (schoolLogoUploaded) update.schoolLogo = schoolLogoUploaded;

    update.slider1Students = buildSliderStudents({
      existing: existing?.slider1Students,
      body: req.body,
      files: req.files,
      prefix: 'slider1',
      includeInfoFields: false,
    });

    update.slider2Students = buildSliderStudents({
      existing: existing?.slider2Students,
      body: req.body,
      files: req.files,
      prefix: 'slider2',
      includeInfoFields: false,
    });

    update.slider3Students = buildSliderStudents({
      existing: existing?.slider3Students,
      body: req.body,
      files: req.files,
      prefix: 'slider3',
      includeInfoFields: true,
    });

    update.announcements = buildAnnouncements({
      existing: existing?.announcements,
      body: req.body,
      count: 8,
    });

    const saved = await Settings.findOneAndUpdate({}, update, {
      upsert: true,
      new: true,
      runValidators: true,
      setDefaultsOnInsert: true,
    });

    return res.redirect('/admin/settings?message=' + encodeURIComponent('Settings updated successfully'));
  } catch (e) {
    return next(e);
  }
};

module.exports = { getSettingsPage, postSettingsPage };
