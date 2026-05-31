const router = require('express').Router();
const {
  listProducts, getProduct, createProduct, updateProduct, deleteProduct,
} = require('../controllers/product.controller');
const { getProductReviews, createReview } = require('../controllers/review.controller');
const { authenticate, requireRole } = require('../middleware/auth');
const validate = require('../middleware/validate');
const { createProductRules, updateProductRules } = require('../validators/product.validator');
const { reviewRules } = require('../validators/order.validator');

// Product CRUD
router.get('/', listProducts);
router.get('/:id', getProduct);
router.post('/', authenticate, requireRole('admin'), createProductRules, validate, createProduct);
router.patch('/:id', authenticate, requireRole('admin'), updateProductRules, validate, updateProduct);
router.delete('/:id', authenticate, requireRole('admin'), deleteProduct);

// Reviews nested under products
router.get('/:id/reviews', getProductReviews);
router.post('/:id/reviews', authenticate, reviewRules, validate, createReview);

module.exports = router;
