import express from 'express';
import {
  getProjects,
  getProject,
  createProject,
  updateProject,
  deleteProject,
  getProjectStats
} from '../controllers/projectController';

const router = express.Router();

// Public routes
router.get('/', getProjects);
router.get('/stats', getProjectStats);
router.get('/:id', getProject);

// Protected routes (add auth middleware later)
router.post('/', createProject);
router.put('/:id', updateProject);
router.delete('/:id', deleteProject);

export default router; 