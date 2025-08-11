import { Request, Response } from 'express';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import File from '../models/File';

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadDir = path.join(__dirname, '../../uploads');
    
    // Create uploads directory if it doesn't exist
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    // Generate unique filename with timestamp
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    const ext = path.extname(file.originalname);
    cb(null, file.fieldname + '-' + uniqueSuffix + ext);
  }
});

// File filter for security
const fileFilter = (req: Request, file: Express.Multer.File, cb: multer.FileFilterCallback) => {
  // Allowed file types
  const allowedMimes = [
    // Images
    'image/jpeg',
    'image/jpg',
    'image/png',
    'image/gif',
    'image/webp',
    'image/svg+xml',
    // Documents
    'application/pdf',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'text/plain',
    // Archives
    'application/zip',
    'application/x-rar-compressed'
  ];

  if (allowedMimes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error('Invalid file type. Only images, documents, and archives are allowed.'));
  }
};

// Configure multer
export const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB limit
    files: 5 // Maximum 5 files per request
  }
});

// Upload single file
export const uploadFile = async (req: Request, res: Response): Promise<void> => {
  try {
    if (!req.file) {
      res.status(400).json({
        success: false,
        message: 'No file uploaded'
      });
      return;
    }

    const { category, description, tags, isPublic } = req.body;

    // Validate category
    const validCategories = ['cv', 'project-image', 'blog-image', 'profile-image', 'other'];
    if (!category || !validCategories.includes(category)) {
      res.status(400).json({
        success: false,
        message: 'Valid category is required'
      });
      return;
    }

    // Create file record
    const file = new File({
      filename: req.file.filename,
      originalName: req.file.originalname,
      mimetype: req.file.mimetype,
      size: req.file.size,
      path: req.file.path,
      url: `/uploads/${req.file.filename}`,
      category,
      description: description || '',
              uploadedBy: (req as any).user._id,
      isPublic: isPublic !== 'false', // Default to true
      tags: tags ? tags.split(',').map((tag: string) => tag.trim()) : []
    });

    await file.save();

    res.status(201).json({
      success: true,
      message: 'File uploaded successfully',
      data: { file }
    });
  } catch (error: any) {
    console.error('File upload error:', error);
    
    // Clean up uploaded file if database save fails
    if (req.file && req.file.path) {
      try {
        fs.unlinkSync(req.file.path);
      } catch (unlinkError) {
        console.error('Error deleting uploaded file:', unlinkError);
      }
    }

    res.status(500).json({
      success: false,
      message: 'File upload failed',
      error: error.message
    });
  }
};

// Upload multiple files
export const uploadMultipleFiles = async (req: Request, res: Response): Promise<void> => {
  try {
    if (!req.files || req.files.length === 0) {
      res.status(400).json({
        success: false,
        message: 'No files uploaded'
      });
      return;
    }

    const { category, description, tags, isPublic } = req.body;
    const uploadedFiles = [];
    const errors = [];

    // Validate category
    const validCategories = ['cv', 'project-image', 'blog-image', 'profile-image', 'other'];
    if (!category || !validCategories.includes(category)) {
      res.status(400).json({
        success: false,
        message: 'Valid category is required'
      });
      return;
    }

    // Process each file
    for (const file of req.files as Express.Multer.File[]) {
      try {
        const fileRecord = new File({
          filename: file.filename,
          originalName: file.originalname,
          mimetype: file.mimetype,
          size: file.size,
          path: file.path,
          url: `/uploads/${file.filename}`,
          category,
          description: description || '',
          uploadedBy: (req as any).user._id,
          isPublic: isPublic !== 'false',
          tags: tags ? tags.split(',').map((tag: string) => tag.trim()) : []
        });

        await fileRecord.save();
        uploadedFiles.push(fileRecord);
      } catch (fileError: any) {
        errors.push({
          originalName: file.originalname,
          error: fileError.message
        });

        // Clean up failed file
        try {
          fs.unlinkSync(file.path);
        } catch (unlinkError) {
          console.error('Error deleting failed file:', unlinkError);
        }
      }
    }

    if (uploadedFiles.length === 0) {
      res.status(400).json({
        success: false,
        message: 'No files were uploaded successfully',
        errors
      });
      return;
    }

    res.status(201).json({
      success: true,
      message: `${uploadedFiles.length} file(s) uploaded successfully`,
      data: { 
        files: uploadedFiles,
        errors: errors.length > 0 ? errors : undefined
      }
    });
  } catch (error: any) {
    console.error('Multiple file upload error:', error);
    res.status(500).json({
      success: false,
      message: 'Multiple file upload failed',
      error: error.message
    });
  }
};

// Get all files (with pagination and filtering)
export const getFiles = async (req: Request, res: Response): Promise<void> => {
  try {
    const { 
      page = 1, 
      limit = 10, 
      category, 
      search, 
      sortBy = 'createdAt', 
      sortOrder = 'desc' 
    } = req.query;

    const query: any = {};

    // Filter by category
    if (category) {
      query.category = category;
    }

    // Filter by public access if isPublic parameter is provided
    if (req.query.isPublic !== undefined) {
      query.isPublic = req.query.isPublic === 'true';
    }

    // Search in filename, originalName, description, and tags
    if (search) {
      query.$or = [
        { filename: { $regex: search, $options: 'i' } },
        { originalName: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
        { tags: { $in: [new RegExp(search as string, 'i')] } }
      ];
    }

    // Build sort object
    const sort: any = {};
    sort[sortBy as string] = sortOrder === 'desc' ? -1 : 1;

    // Execute query with pagination
    const skip = (Number(page) - 1) * Number(limit);
    
    const files = await File.find(query)
      .populate('uploadedBy', 'username email')
      .sort(sort)
      .skip(skip)
      .limit(Number(limit));

    const total = await File.countDocuments(query);

    res.status(200).json({
      success: true,
      data: {
        files,
        pagination: {
          currentPage: Number(page),
          totalPages: Math.ceil(total / Number(limit)),
          totalFiles: total,
          hasNextPage: Number(page) < Math.ceil(total / Number(limit)),
          hasPrevPage: Number(page) > 1
        }
      }
    });
  } catch (error: any) {
    console.error('Get files error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve files',
      error: error.message
    });
  }
};

// Get single file
export const getFile = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;

    const file = await File.findById(id).populate('uploadedBy', 'username email');
    
    if (!file) {
      res.status(404).json({
        success: false,
        message: 'File not found'
      });
      return;
    }

    res.status(200).json({
      success: true,
      data: { file }
    });
  } catch (error: any) {
    console.error('Get file error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve file',
      error: error.message
    });
  }
};

// Update file metadata
export const updateFile = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const { description, tags, isPublic, category } = req.body;

    const file = await File.findById(id);
    
    if (!file) {
      res.status(404).json({
        success: false,
        message: 'File not found'
      });
      return;
    }

    // Check if user owns the file or is super-admin
    if (file.uploadedBy.toString() !== (req as any).user._id.toString() && (req as any).user.role !== 'super-admin') {
      res.status(403).json({
        success: false,
        message: 'You can only update your own files'
      });
      return;
    }

    // Update fields
    if (description !== undefined) file.description = description;
    if (tags !== undefined) file.tags = tags.split(',').map((tag: string) => tag.trim());
    if (isPublic !== undefined) file.isPublic = isPublic === 'true';
    if (category !== undefined) file.category = category;

    await file.save();

    res.status(200).json({
      success: true,
      message: 'File updated successfully',
      data: { file }
    });
  } catch (error: any) {
    console.error('Update file error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update file',
      error: error.message
    });
  }
};

// Delete file
export const deleteFile = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;

    const file = await File.findById(id);
    
    if (!file) {
      res.status(404).json({
        success: false,
        message: 'File not found'
      });
      return;
    }

    // Check if user owns the file or is super-admin
    if (file.uploadedBy.toString() !== (req as any).user._id.toString() && (req as any).user.role !== 'super-admin') {
      res.status(403).json({
        success: false,
        message: 'You can only delete your own files'
      });
      return;
    }

    // Delete physical file
    try {
      if (fs.existsSync(file.path)) {
        fs.unlinkSync(file.path);
      }
    } catch (unlinkError) {
      console.error('Error deleting physical file:', unlinkError);
    }

    // Delete database record
    await File.findByIdAndDelete(id);

    res.status(200).json({
      success: true,
      message: 'File deleted successfully'
    });
  } catch (error: any) {
    console.error('Delete file error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete file',
      error: error.message
    });
  }
};

// Download file
export const downloadFile = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;

    const file = await File.findById(id);
    
    if (!file) {
      res.status(404).json({
        success: false,
        message: 'File not found'
      });
      return;
    }

    // Check if file exists physically
    if (!fs.existsSync(file.path)) {
      res.status(404).json({
        success: false,
        message: 'File not found on server'
      });
      return;
    }

    // Set headers for download
    res.setHeader('Content-Type', file.mimetype);
    res.setHeader('Content-Disposition', `attachment; filename="${file.originalName}"`);
    res.setHeader('Content-Length', file.size);

    // Stream file
    const fileStream = fs.createReadStream(file.path);
    fileStream.pipe(res);
  } catch (error: any) {
    console.error('Download file error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to download file',
      error: error.message
    });
  }
};
