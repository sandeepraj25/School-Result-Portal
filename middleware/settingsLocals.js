const { getSettings } = require('../utils/settings');

const settingsLocals = async (req, res, next) => {
  try {
    const settings = await getSettings();
    res.locals.settings = settings;
    return next();
  } catch (e) {
    return next(e);
  }
};

module.exports = settingsLocals;
