import express from 'express';
import { getFiles, getFile, downloadFile } from '../controllers/fileController';

const router = express.Router();

// Public routes for file access
router.get('/', getFiles); // Get public files
router.get('/:id', getFile); // Get file details
router.get('/:id/download', downloadFile); // Download file

export default router;
