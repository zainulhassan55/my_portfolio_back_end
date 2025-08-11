import express from 'express';
import { 
  getDashboardStats, 
  getSystemHealth, 
  getUserManagement, 
  createAdminUser, 
  updateAdminUser, 
  deleteAdminUser, 
  exportData 
} from '../controllers/adminController';
import { 
  uploadFile, 
  uploadMultipleFiles, 
  getFiles, 
  getFile, 
  updateFile, 
  deleteFile, 
  downloadFile 
} from '../controllers/fileController';
import { authenticateToken, requireRole } from '../middleware/auth';
import { upload } from '../controllers/fileController';

const router = express.Router();

// Apply authentication middleware to all admin routes
router.use(authenticateToken);

// Dashboard routes
router.get('/dashboard', requireRole(['admin', 'super-admin']), getDashboardStats);
router.get('/system-health', requireRole(['admin', 'super-admin']), getSystemHealth);

// File management routes
router.post('/files/upload', requireRole(['admin', 'super-admin']), upload.single('file'), uploadFile);
router.post('/files/upload-multiple', requireRole(['admin', 'super-admin']), upload.array('files', 5), uploadMultipleFiles);
router.get('/files', requireRole(['admin', 'super-admin']), getFiles);
router.get('/files/:id', requireRole(['admin', 'super-admin']), getFile);
router.put('/files/:id', requireRole(['admin', 'super-admin']), updateFile);
router.delete('/files/:id', requireRole(['admin', 'super-admin']), deleteFile);
router.get('/files/:id/download', requireRole(['admin', 'super-admin']), downloadFile);

// User management routes (super-admin only)
router.get('/users', requireRole(['super-admin']), getUserManagement);
router.post('/users', requireRole(['super-admin']), createAdminUser);
router.put('/users/:id', requireRole(['admin', 'super-admin']), updateAdminUser);
router.delete('/users/:id', requireRole(['super-admin']), deleteAdminUser);

// Data export routes
router.get('/export', requireRole(['admin', 'super-admin']), exportData);

export default router; 