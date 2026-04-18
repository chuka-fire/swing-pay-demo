const User = require('../models/User');
const Transaction = require('../models/Transaction');
const AuditLog = require('../models/AuditLog');

// GET /admin
exports.getAdminDashboard = async (req, res) => {
  try {
    const users = await User.find({}, 'name email role walletBalance').lean();

    const totalUsers = users.length;
    const totalBalance = users.reduce((sum, u) => sum + u.walletBalance, 0);

    const txStats = await Transaction.aggregate([
      { $group: {
        _id: '$type',
        count: { $sum: 1 },
        total: { $sum: '$amount' },
      }},
    ]);

    const metrics = { totalUsers, totalBalance, credits: 0, debits: 0, creditCount: 0, debitCount: 0 };
    txStats.forEach(s => {
      if (s._id === 'credit') { metrics.credits = s.total; metrics.creditCount = s.count; }
      if (s._id === 'debit')  { metrics.debits = s.total;  metrics.debitCount = s.count; }
    });
    metrics.totalTx = metrics.creditCount + metrics.debitCount;

    res.render('admin', { users, metrics });
  } catch (err) {
    console.error('Admin dashboard error:', err.message);
    res.status(500).send('Server error');
  }
};

// GET /admin/user/:id
exports.getUserDetail = async (req, res) => {
  try {
    const targetUser = await User.findById(req.params.id, 'name email role walletBalance referralCode referredBy createdAt').lean();
    if (!targetUser) {
      req.flash('error', 'User not found.');
      return res.redirect('/admin');
    }
    const transactions = await Transaction.find({ user: targetUser._id })
      .sort({ createdAt: -1 })
      .lean();
    res.render('adminUser', { targetUser, transactions });
  } catch (err) {
    console.error('User detail error:', err.message);
    res.status(500).send('Server error');
  }
};

// POST /admin/credit-debit
exports.postCreditDebit = async (req, res) => {
  try {
    const { userId, type, amount, description } = req.body;
    const parsedAmount = parseFloat(amount);

    if (!userId || !type || isNaN(parsedAmount) || parsedAmount <= 0) {
      req.flash('error', 'Invalid input. Please check all fields.');
      return res.redirect('/admin');
    }

    const user = await User.findById(userId);
    if (!user) {
      req.flash('error', 'User not found.');
      return res.redirect('/admin');
    }

    if (type === 'credit') {
      user.walletBalance += parsedAmount;
    } else if (type === 'debit') {
      user.walletBalance -= parsedAmount;
    }

    await user.save();

    await Transaction.create({
      user: user._id,
      type,
      amount: parsedAmount,
      description: description || `Admin ${type}`,
    });

    req.flash('success', `Successfully ${type}ed $${parsedAmount.toFixed(2)} to ${user.name}.`);

    await AuditLog.create({
      admin: req.session.userId,
      action: type,
      target: user._id,
      details: `${type} $${parsedAmount.toFixed(2)} — ${description || 'No description'}`,
    });

    res.redirect('/admin');
  } catch (err) {
    console.error('Credit/debit error:', err.message);
    res.status(500).send('Server error');
  }
};

// GET /admin/logs
exports.getAuditLogs = async (req, res) => {
  try {
    const logs = await AuditLog.find()
      .sort({ createdAt: -1 })
      .populate('admin', 'name email')
      .populate('target', 'name email')
      .lean();
    res.render('adminLogs', { logs });
  } catch (err) {
    console.error('Audit log error:', err.message);
    res.status(500).send('Server error');
  }
};
