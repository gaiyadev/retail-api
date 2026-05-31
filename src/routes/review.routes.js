const router = require('express').Router();
const { deleteReview } = require('../controllers/review.controller');
const { authenticate } = require('../middleware/auth');

router.use(authenticate);

// DELETE /api/reviews/:id (owner or admin)
router.delete('/:id', deleteReview);

module.exports = router;
