import express from 'express';
import rateLimit from 'express-rate-limit';
import { 
  login, 
  logout, 
  getProfile, 
  updateProfile, 
  changePassword, 
  forgotPassword, 
  resetPassword 
} from '../controllers/authController';
import { authenticateToken, authRateLimit } from '../middleware/auth';

const router = express.Router();

// Apply rate limiting to auth routes
router.use(rateLimit(authRateLimit));

// Public routes
router.post('/login', login);
router.post('/forgot-password', forgotPassword);
router.post('/reset-password', resetPassword);

// Protected routes - apply authentication middleware to all routes below
router.use(authenticateToken);
router.post('/logout', logout);
router.get('/profile', getProfile);
router.put('/profile', updateProfile);
router.put('/change-password', changePassword);

export default router; 