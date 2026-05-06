const express = require('express');
const session = require('express-session');
const { MongoStore } = require('connect-mongo');
const flash = require('connect-flash');
const expressLayouts = require('express-ejs-layouts');
const path = require('path');
const connectDB = require('./config/db');

// Connect to MongoDB (required when Vercel uses app.js as the serverless entry point)
connectDB();

const app = express();

// View engine
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.use(expressLayouts);
app.set('layout', 'layout');

// Body parsing
app.use(express.urlencoded({ extended: false }));
app.use(express.json());

// Static files
app.use(express.static(path.join(__dirname, 'public')));

// Trust Vercel's reverse proxy so secure cookies work over HTTPS
app.set('trust proxy', 1);

// Sessions stored in MongoDB Atlas
app.use(session({
  secret: process.env.SESSION_SECRET,
  resave: false,
  saveUninitialized: false,
  store: MongoStore.create({ mongoUrl: process.env.MONGO_URI }),
  cookie: {
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
  },
}));

// Make session user available to all views
app.use(flash());
app.use(async (req, res, next) => {
  res.locals.success = req.flash('success');
  res.locals.flashErrors = req.flash('error');
  if (req.session && req.session.userId) {
    try {
      const User = require('./models/User');
      res.locals.user = await User.findById(req.session.userId).lean();
    } catch (e) {
      res.locals.user = null;
    }
  } else {
    res.locals.user = null;
  }
  next();
});

// Routes
const authRoutes = require('./routes/authRoutes');
const dashboardRoutes = require('./routes/dashboardRoutes');
const adminRoutes = require('./routes/adminRoutes');
app.get('/', (req, res) => {
  if (req.session && req.session.userId) {
    return res.redirect(req.session.role === 'admin' ? '/admin' : '/dashboard');
  }
  res.render('landing', { layout: false, title: 'SwingPay — Fintech Simulation Dashboard' });
});
app.use('/', authRoutes);
app.use('/', dashboardRoutes);
app.use('/', adminRoutes);

module.exports = app;
