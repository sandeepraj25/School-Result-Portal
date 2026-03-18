const { validationResult } = require('express-validator');
const bcrypt = require('bcrypt');

const Admin = require('../models/Admin');
const { signAdminToken } = require('../utils/jwt');

const getLogin = async (req, res) => {
  return res.render('admin/login', { errors: [], values: {} });
};

const postLogin = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).render('admin/login', {
        errors: errors.array(),
        values: { email: req.body.email || '' },
      });
    }

    const { email, password } = req.body;

    const admin = await Admin.findOne({ email: String(email).toLowerCase() });
    if (!admin) {
      return res.status(401).render('admin/login', {
        errors: [{ msg: 'Invalid email or password' }],
        values: { email },
      });
    }

    const ok = await bcrypt.compare(password, admin.password);
    if (!ok) {
      return res.status(401).render('admin/login', {
        errors: [{ msg: 'Invalid email or password' }],
        values: { email },
      });
    }

    const token = signAdminToken(admin);

    res.cookie('admin_token', token, {
      httpOnly: true,
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
      maxAge: 24 * 60 * 60 * 1000,
    });

    return res.redirect('/admin/dashboard');
  } catch (e) {
    return next(e);
  }
};

const logout = async (req, res) => {
  res.clearCookie('admin_token');
  return res.redirect('/admin/login');
};

module.exports = { getLogin, postLogin, logout };
