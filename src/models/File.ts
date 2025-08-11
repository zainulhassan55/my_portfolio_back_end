import mongoose, { Document, Schema } from 'mongoose';

export interface IFile extends Document {
  filename: string;
  originalName: string;
  mimetype: string;
  size: number;
  path: string;
  url: string;
  category: 'cv' | 'project-image' | 'blog-image' | 'profile-image' | 'other';
  description?: string;
  uploadedBy: mongoose.Types.ObjectId;
  isPublic: boolean;
  tags?: string[];
  createdAt: Date;
  updatedAt: Date;
}

const fileSchema = new Schema<IFile>({
  filename: {
    type: String,
    required: true
  },
  originalName: {
    type: String,
    required: true
  },
  mimetype: {
    type: String,
    required: true
  },
  size: {
    type: Number,
    required: true
  },
  path: {
    type: String,
    required: true
  },
  url: {
    type: String,
    required: true
  },
  category: {
    type: String,
    enum: ['cv', 'project-image', 'blog-image', 'profile-image', 'other'],
    required: true
  },
  description: {
    type: String,
    trim: true
  },
  uploadedBy: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  isPublic: {
    type: Boolean,
    default: true
  },
  tags: [{
    type: String,
    trim: true
  }]
}, {
  timestamps: true
});

// Index for efficient queries
fileSchema.index({ category: 1, uploadedBy: 1 });
fileSchema.index({ tags: 1 });
fileSchema.index({ createdAt: -1 });

export default mongoose.model<IFile>('File', fileSchema);
