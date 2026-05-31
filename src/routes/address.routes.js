const router = require('express').Router();
const {
  listAddresses, createAddress, updateAddress, deleteAddress,
} = require('../controllers/address.controller');
const { authenticate } = require('../middleware/auth');
const validate = require('../middleware/validate');
const { addressRules } = require('../validators/order.validator');

router.use(authenticate);

router.get('/', listAddresses);
router.post('/', addressRules, validate, createAddress);
router.patch('/:id', updateAddress);
router.delete('/:id', deleteAddress);

module.exports = router;
