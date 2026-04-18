const bcrypt = require('bcryptjs');
const dotenv = require('dotenv');
const { connectDB } = require('./config/db');
const User = require('./models/User');

dotenv.config();

const createAdmin = async () => {
  await connectDB();

  const adminEmail = process.env.ADMIN_EMAIL || 'admin@example.com';
  const adminPassword = process.env.ADMIN_PASSWORD || 'Admin123!';

  const existingAdmin = await User.findOne({ email: adminEmail });
  if (existingAdmin) {
    console.log(`Admin user already exists: ${adminEmail}`);
    process.exit(0);
  }

  const salt = await bcrypt.genSalt(10);
  const hashedPassword = await bcrypt.hash(adminPassword, salt);

  const admin = await User.create({
    name: 'Admin User',
    email: adminEmail,
    password: hashedPassword,
    role: 'admin',
  });

  console.log('Admin user created successfully:');
  console.log({
    id: admin._id.toString(),
    email: admin.email,
    password: adminPassword,
  });
  process.exit(0);
};

createAdmin().catch((err) => {
  console.error('Failed to create admin user:', err);
  process.exit(1);
});
