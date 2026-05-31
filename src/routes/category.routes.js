const router = require('express').Router();
const {
  listCategories, getCategory, createCategory, updateCategory, deleteCategory,
} = require('../controllers/category.controller');
const { authenticate, requireRole } = require('../middleware/auth');

router.get('/', listCategories);
router.get('/:id', getCategory);
router.post('/', authenticate, requireRole('admin'), createCategory);
router.patch('/:id', authenticate, requireRole('admin'), updateCategory);
router.delete('/:id', authenticate, requireRole('admin'), deleteCategory);

module.exports = router;
