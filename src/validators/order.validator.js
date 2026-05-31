const { body } = require('express-validator');

const createOrderRules = [
  body('addressId')
    .isUUID()
    .withMessage('A valid address ID is required'),
  body('paymentMethod')
    .optional()
    .isIn(['card', 'bank_transfer', 'pay_on_delivery'])
    .withMessage('Invalid payment method'),
  body('notes')
    .optional()
    .isString()
    .isLength({ max: 500 }),
];

const reviewRules = [
  body('rating')
    .isInt({ min: 1, max: 5 })
    .withMessage('Rating must be between 1 and 5'),
  body('title').optional().isString().trim().isLength({ max: 150 }),
  body('body').optional().isString().isLength({ max: 2000 }),
];

const cartRules = [
  body('productId').isUUID().withMessage('Valid product ID is required'),
  body('quantity').isInt({ min: 1, max: 100 }).withMessage('Quantity must be between 1 and 100'),
];

const addressRules = [
  body('fullName').trim().notEmpty().withMessage('Full name is required'),
  body('phone').trim().notEmpty().withMessage('Phone is required'),
  body('addressLine1').trim().notEmpty().withMessage('Address line 1 is required'),
  body('city').trim().notEmpty().withMessage('City is required'),
  body('state').trim().notEmpty().withMessage('State is required'),
  body('label').optional().isString().isLength({ max: 50 }),
  body('country').optional().isString().isLength({ max: 100 }),
  body('isDefault').optional().isBoolean(),
];

module.exports = { createOrderRules, reviewRules, cartRules, addressRules };
