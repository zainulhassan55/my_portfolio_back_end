import express from 'express';

const router = express.Router();

// TODO: Implement blog routes
router.get('/', (req, res) => {
  res.status(501).json({ message: 'Blog functionality not implemented yet' });
});

router.get('/:slug', (req, res) => {
  res.status(501).json({ message: 'Blog post not implemented yet' });
});

export default router; 