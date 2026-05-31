const router = require('express').Router();
const {
  getCart, addToCart, updateCartItem, removeCartItem, clearCart,
} = require('../controllers/cart.controller');
const { authenticate } = require('../middleware/auth');
const validate = require('../middleware/validate');
const { cartRules } = require('../validators/order.validator');

router.use(authenticate);

router.get('/', getCart);
router.post('/', cartRules, validate, addToCart);
router.patch('/:itemId', updateCartItem);
router.delete('/', clearCart);
router.delete('/:itemId', removeCartItem);

module.exports = router;
