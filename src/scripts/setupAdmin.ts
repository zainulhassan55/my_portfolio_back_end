import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';
import User from '../models/User';

// Load environment variables
dotenv.config();

const createInitialAdmin = async () => {
  try {
    // Connect to MongoDB
    const mongoURI = process.env.MONGODB_URI;
    if (!mongoURI) {
      throw new Error('MONGODB_URI is not defined in environment variables');
    }
    
    await mongoose.connect(mongoURI);
    console.log('✅ Connected to MongoDB');

    // Check if admin user already exists
    const existingAdmin = await User.findOne({ role: 'super-admin' });
    if (existingAdmin) {
      console.log('⚠️  Super admin user already exists');
      process.exit(0);
    }

    // Get admin credentials from environment variables
    const adminUsername = process.env.DEFAULT_ADMIN_USERNAME || 'admin';
    const adminEmail = process.env.DEFAULT_ADMIN_EMAIL || 'admin@yourdomain.com';
    const adminPassword = process.env.DEFAULT_ADMIN_PASSWORD || 'admin123456';
    const adminRole = process.env.DEFAULT_ADMIN_ROLE || 'super-admin';

    // Hash password
    const salt = await bcrypt.genSalt(12);
    const hashedPassword = await bcrypt.hash(adminPassword, salt);

    // Create admin user
    const adminUser = new User({
      username: adminUsername,
      email: adminEmail,
      password: hashedPassword,
      role: adminRole,
      isActive: true
    });

    await adminUser.save();

    console.log('✅ Initial admin user created successfully');
    console.log(`👤 Username: ${adminUsername}`);
    console.log(`📧 Email: ${adminEmail}`);
    console.log(`🔑 Password: ${adminPassword}`);
    console.log(`👑 Role: ${adminRole}`);
    console.log('\n⚠️  IMPORTANT: Change these credentials after first login!');

    process.exit(0);
  } catch (error) {
    console.error('❌ Error creating admin user:', error);
    process.exit(1);
  }
};

// Run the script
createInitialAdmin();
