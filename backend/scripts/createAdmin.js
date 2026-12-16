const path = require('path');
const dotenv = require('dotenv');

dotenv.config({ path: path.resolve(__dirname, '..', '..', '.env') });

const { connectDB, disconnectDB } = require('../config/db');
const User = require('../models/User');

const createAdmin = async () => {
  const name = process.argv[2] || process.env.ADMIN_NAME || 'SpiceCraft Admin';
  const email = (process.argv[3] || process.env.ADMIN_EMAIL || 'admin@spicecraft.com').toLowerCase();
  const password = process.argv[4] || process.env.ADMIN_PASSWORD || 'Admin@12345';

  await connectDB();

  const existing = await User.findOne({ email });
  if (existing) {
    if (existing.role !== 'ADMIN') {
      console.error(`Email ${email} already belongs to a USER account. Aborting.`);
      process.exit(1);
    }
    existing.name = name;
    existing.password = password;
    await existing.save();
    console.log(`Updated existing Admin account: ${email}`);
  } else {
    await User.create({
      name,
      email,
      password,
      role: 'ADMIN',
      phone: '+91 98765 00000',
      address: 'SpiceCraft Headquarters',
    });
    console.log(`Created Admin account: ${email}`);
  }

  await disconnectDB();
};

createAdmin().catch((err) => {
  console.error('Admin creation failed:', err.message);
  process.exit(1);
});
