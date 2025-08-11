const mongoose = require('mongoose');
require('dotenv').config();

const checkAllFiles = async () => {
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

    // Find ALL files
    const allFiles = await File.find({});
    
    console.log(`\n📁 Found ${allFiles.length} total file(s) in database:`);
    
    if (allFiles.length === 0) {
      console.log('❌ No files found in database at all');
      console.log('💡 You need to upload a file first through your admin panel');
    } else {
      allFiles.forEach((file, index) => {
        console.log(`\n--- File ${index + 1} ---`);
        console.log(`📁 Filename: ${file.filename}`);
        console.log(`📄 Original Name: ${file.originalName}`);
        console.log(`🏷️ Category: ${file.category}`);
        console.log(`🌐 Is Public: ${file.isPublic}`);
        console.log(`📅 Created: ${file.createdAt}`);
        console.log(`📏 Size: ${Math.round(file.size / 1024)} KB`);
        console.log(`🔗 URL: ${file.url}`);
      });
    }

    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error);
    process.exit(1);
  }
};

checkAllFiles();
