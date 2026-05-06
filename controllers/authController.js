const bcrypt = require('bcryptjs');
const User = require('../models/User');
const Transaction = require('../models/Transaction');

exports.getRegister = (req, res) => {
  res.render('register', { error: null, layout: false });
};

exports.postRegister = async (req, res) => {
  try {
    const { name, email, password, referralCode } = req.body;

    const existing = await User.findOne({ email });
    if (existing) {
      return res.render('register', { error: 'Email already registered.', layout: false });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const userData = { name, email, password: hashedPassword };

    if (referralCode) {
      const referrer = await User.findOne({ referralCode: referralCode.toUpperCase() });
      if (referrer) {
        userData.referredBy = referrer._id;

        // Reward referrer with $10
        referrer.walletBalance += 10;
        await referrer.save();
        await Transaction.create({
          user: referrer._id,
          type: 'credit',
          amount: 10,
          description: `Referral bonus — ${name} joined`,
        });
      }
    }

    await User.create(userData);
    req.flash('success', 'Account created! Please log in.');
    res.redirect('/login');
  } catch (err) {
    console.error('Register error:', err.message);
    res.render('register', { error: 'Something went wrong. Please try again.', layout: false });
  }
};

exports.getLogin = (req, res) => {
  res.render('login', { error: null, layout: false });
};

exports.postLogin = async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email });
    if (!user) {
      return res.render('login', { error: 'Invalid email or password.', layout: false });
    }

    const match = await bcrypt.compare(password, user.password);
    if (!match) {
      return res.render('login', { error: 'Invalid email or password.', layout: false });
    }

    req.session.userId = user._id;
    req.session.role = user.role;
    req.session.save((err) => {
      if (err) {
        console.error('Session save error:', err.message);
        return res.render('login', { error: 'Something went wrong. Please try again.', layout: false });
      }
      res.redirect(user.role === 'admin' ? '/admin' : '/dashboard');
    });
  } catch (err) {
    console.error('Login error:', err.message);
    res.render('login', { error: 'Something went wrong. Please try again.', layout: false });
  }
};

exports.logout = (req, res) => {
  req.session.destroy(() => {
    res.redirect('/login');
  });
};
