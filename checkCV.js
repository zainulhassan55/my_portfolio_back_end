const mongoose = require('mongoose');
require('dotenv').config();

const checkCV = async () => {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ Connected to MongoDB');

    // Define File schema inline
    const fileSchema = new mongoose.Schema({
      filename: String,
      originalName: String,
      mimetype: String,
      size: Number,
      path: String,
      url: String,
      category: String,
      description: String,
      isPublic: Boolean,
      tags: [String],
      uploadedBy: mongoose.Schema.Types.ObjectId,
      createdAt: Date
    });

    const File = mongoose.model('File', fileSchema);

    // Find all CV files
    const cvFiles = await File.find({ category: 'cv' });
    
    console.log(`\n📄 Found ${cvFiles.length} CV file(s):`);
    
    if (cvFiles.length === 0) {
      console.log('❌ No CV files found in database');
      console.log('💡 Make sure to upload a file with category="cv"');
    } else {
      cvFiles.forEach((file, index) => {
        console.log(`\n--- CV File ${index + 1} ---`);
        console.log(`📁 Filename: ${file.filename}`);
        console.log(`📄 Original Name: ${file.originalName}`);
        console.log(`🏷️ Category: ${file.category}`);
        console.log(`🌐 Is Public: ${file.isPublic}`);
        console.log(`📅 Created: ${file.createdAt}`);
        console.log(`📏 Size: ${Math.round(file.size / 1024)} KB`);
      });
    }

    // Check public files endpoint
    console.log('\n🔍 Testing public files endpoint...');
    try {
      const response = await fetch('http://localhost:5000/api/files?category=cv&isPublic=true');
      const data = await response.json();
      console.log('✅ Public endpoint response:', data);
    } catch (error) {
      console.log('❌ Public endpoint error:', error.message);
    }

    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error);
    process.exit(1);
  }
};

checkCV();
