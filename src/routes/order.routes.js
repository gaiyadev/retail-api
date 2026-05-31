const router = require('express').Router();
const {
  listOrders, getOrder, createOrder, updateOrderStatus, cancelOrder,
} = require('../controllers/order.controller');
const { authenticate, requireRole } = require('../middleware/auth');
const validate = require('../middleware/validate');
const { createOrderRules } = require('../validators/order.validator');

router.use(authenticate);

router.get('/', listOrders);
router.get('/:id', getOrder);
router.post('/', createOrderRules, validate, createOrder);
router.patch('/:id/status', requireRole('admin'), updateOrderStatus);
router.delete('/:id', cancelOrder);

module.exports = router;
