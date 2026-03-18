const path = require('path');

const cookieParser = require('cookie-parser');
const cors = require('cors');
const dotenv = require('dotenv');
const express = require('express');
const helmet = require('helmet');
const morgan = require('morgan');

const connectDB = require('./config/db');
const errorHandler = require('./middleware/errorHandler');
const settingsLocals = require('./middleware/settingsLocals');

const adminRoutes = require('./routes/adminRoutes');
const studentRoutes = require('./routes/studentRoutes');

dotenv.config();

const app = express();

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

app.use(
  helmet({
    contentSecurityPolicy: {
      useDefaults: true,
      directives: {
        ...helmet.contentSecurityPolicy.getDefaultDirectives(),
        'script-src': ["'self'", "'unsafe-inline'", 'https://cdn.jsdelivr.net', 'https://cdn.tailwindcss.com'],
        'img-src': ["'self'", 'data:', 'https://images.unsplash.com', 'https://via.placeholder.com'],
        'script-src-attr': ["'unsafe-inline'"],
        'script-src-elem': ["'self'", "'unsafe-inline'", 'https://cdn.jsdelivr.net', 'https://cdn.tailwindcss.com'],
        'style-src': ["'self'", "'unsafe-inline'", 'https://cdn.jsdelivr.net'],
      },
    },
  })
);

app.use(cors());
app.use(morgan('dev'));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

app.use('/public', express.static(path.join(__dirname, 'public')));
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

app.use(settingsLocals);

app.get('/health', (req, res) => res.json({ ok: true }));

app.use('/admin', adminRoutes);
app.use('/', studentRoutes);

app.use(errorHandler);

// Connect DB once before handling requests
let isConnected = false;

const initApp = async () => {
  if (!isConnected) {
    await connectDB();
    isConnected = true;
    console.log('Database connected');
  }
};

// Vercel handler
app.use(async (req, res, next) => {
  try {
    await initApp();
    next();
  } catch (err) {
    next(err);
  }
});

// Local server run only
if (require.main === module) {
  (async () => {
    try {
      await initApp();
      const port = process.env.PORT || 5000;
      app.listen(port, () => {
        console.log(`Server running on port ${port}`);
      });
    } catch (err) {
      console.error(err);
      process.exit(1);
    }
  })();
}

module.exports = app;