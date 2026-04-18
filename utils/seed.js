require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('../models/User');
const Transaction = require('../models/Transaction');

const users = [
  { name: 'Admin', email: 'admin@test.com', role: 'admin', walletBalance: 5000 },
  { name: 'Test User', email: 'user@test.com', role: 'user', walletBalance: 500 },
  { name: 'Amara Okafor', email: 'amara@test.com', role: 'user', walletBalance: 1250 },
  { name: 'James Carter', email: 'james@test.com', role: 'user', walletBalance: 820 },
  { name: 'Priya Sharma', email: 'priya@test.com', role: 'user', walletBalance: 340 },
  { name: 'Luis Fernandez', email: 'luis@test.com', role: 'user', walletBalance: 1675 },
  { name: 'Sarah Chen', email: 'sarah@test.com', role: 'user', walletBalance: 90 },
  { name: 'David Mensah', email: 'david@test.com', role: 'user', walletBalance: 2100 },
];

const descriptions = {
  credit: [
    'Salary deposit',
    'Referral bonus',
    'Cashback reward',
    'Refund processed',
    'Welcome bonus',
    'Transfer received',
    'Promo credit',
  ],
  debit: [
    'Utility bill payment',
    'Subscription fee',
    'Transfer sent',
    'Service charge',
    'Purchase — electronics',
    'Withdrawal',
    'Loan repayment',
  ],
};

function randomItem(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

function randomAmount(min, max) {
  return parseFloat((Math.random() * (max - min) + min).toFixed(2));
}

function randomDate(daysBack) {
  const now = Date.now();
  return new Date(now - Math.floor(Math.random() * daysBack * 24 * 60 * 60 * 1000));
}

async function seed() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to MongoDB');

    // Clear existing data
    await User.deleteMany({});
    await Transaction.deleteMany({});
    console.log('Cleared existing users and transactions');

    // Hash password (same for all demo accounts)
    const password = await bcrypt.hash('password123', 10);

    // Create users
    const createdUsers = [];
    for (const u of users) {
      const user = await User.create({ ...u, password });
      createdUsers.push(user);
    }
    console.log(`Seeded ${createdUsers.length} users`);

    // Set referrals: users 2–4 referred by user 1 (Amara)
    const referrer = createdUsers[1]; // Amara
    for (let i = 2; i <= 4; i++) {
      createdUsers[i].referredBy = referrer._id;
      await createdUsers[i].save();
    }

    // Generate transactions
    const transactions = [];
    for (const user of createdUsers) {
      const count = 4 + Math.floor(Math.random() * 6); // 4–9 per user
      for (let i = 0; i < count; i++) {
        const type = Math.random() > 0.4 ? 'credit' : 'debit';
        transactions.push({
          user: user._id,
          type,
          amount: randomAmount(5, 500),
          description: randomItem(descriptions[type]),
          createdAt: randomDate(60),
        });
      }
    }
    await Transaction.insertMany(transactions);
    console.log(`Seeded ${transactions.length} transactions`);

    console.log('\n--- Demo Accounts ---');
    console.log('Admin:  admin@test.com / password123');
    console.log('User:   amara@test.com  / password123');
    console.log('(All accounts use password: password123)');

    await mongoose.disconnect();
    console.log('\nDone.');
  } catch (err) {
    console.error('Seed error:', err.message);
    process.exit(1);
  }
}

seed();
