const Settings = require('../models/Settings');

const getSettings = async () => {
  let settings = await Settings.findOne();
  if (!settings) {
    settings = await Settings.create({});
  }
  return settings;
};

module.exports = { getSettings };
