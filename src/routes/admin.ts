import express from 'express';

const router = express.Router();

// TODO: Implement admin routes
router.get('/dashboard', (req, res) => {
  res.status(501).json({ message: 'Admin dashboard not implemented yet' });
});

export default router; 