const User = require('../models/User');
const Transaction = require('../models/Transaction');

// GET /dashboard
exports.getDashboard = async (req, res) => {
  try {
    const user = await User.findById(req.session.userId).lean();
    if (!user) {
      req.session.destroy(() => res.redirect('/login'));
      return;
    }

    const filter = req.query.type;
    const query = { user: user._id };
    if (filter === 'credit' || filter === 'debit') {
      query.type = filter;
    }

    const transactions = await Transaction.find(query)
      .sort({ createdAt: -1 })
      .lean();

    const recent = await Transaction.find({ user: user._id })
      .sort({ createdAt: -1 })
      .limit(5)
      .lean();

    res.render('dashboard', { user, transactions, filter: filter || 'all', recent });
  } catch (err) {
    console.error('Dashboard error:', err.message);
    res.status(500).send('Server error');
  }
};

// POST /transfer
exports.postTransfer = async (req, res) => {
  try {
    const { email, amount } = req.body;
    const parsedAmount = parseFloat(amount);

    const sender = await User.findById(req.session.userId);
    if (!sender) {
      req.session.destroy(() => res.redirect('/login'));
      return;
    }

    if (!email || isNaN(parsedAmount) || parsedAmount <= 0) {
      req.flash('error', 'Invalid transfer details.');
      return res.redirect('/dashboard');
    }

    if (email.toLowerCase() === sender.email) {
      req.flash('error', 'You cannot transfer to yourself.');
      return res.redirect('/dashboard');
    }

    const recipient = await User.findOne({ email: email.toLowerCase() });
    if (!recipient) {
      req.flash('error', 'Recipient not found.');
      return res.redirect('/dashboard');
    }

    if (sender.walletBalance < parsedAmount) {
      req.flash('error', 'Insufficient balance.');
      return res.redirect('/dashboard');
    }

    // Update balances
    sender.walletBalance -= parsedAmount;
    recipient.walletBalance += parsedAmount;
    await sender.save();
    await recipient.save();

    // Log both transactions
    await Transaction.create([
      { user: sender._id, type: 'debit', amount: parsedAmount, description: `Transfer to ${recipient.name}` },
      { user: recipient._id, type: 'credit', amount: parsedAmount, description: `Transfer from ${sender.name}` },
    ]);

    req.flash('success', `$${parsedAmount.toFixed(2)} sent to ${recipient.name}.`);
    res.redirect('/dashboard');
  } catch (err) {
    console.error('Transfer error:', err.message);
    req.flash('error', 'Transfer failed. Please try again.');
    res.redirect('/dashboard');
  }
};
