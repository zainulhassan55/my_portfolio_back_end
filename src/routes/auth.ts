import express from 'express';

const router = express.Router();

// TODO: Implement authentication routes
router.post('/login', (req, res) => {
  res.status(501).json({ message: 'Authentication not implemented yet' });
});

router.post('/register', (req, res) => {
  res.status(501).json({ message: 'Registration not implemented yet' });
});

router.post('/logout', (req, res) => {
  res.status(501).json({ message: 'Logout not implemented yet' });
});

export default router; 