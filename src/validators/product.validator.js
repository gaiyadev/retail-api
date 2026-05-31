const { body } = require('express-validator');

const createProductRules = [
  body('name').trim().notEmpty().withMessage('Product name is required').isLength({ max: 255 }),
  body('price')
    .isFloat({ min: 0 })
    .withMessage('Price must be a positive number'),
  body('stock')
    .optional()
    .isInt({ min: 0 })
    .withMessage('Stock must be a non-negative integer'),
  body('categoryId')
    .optional()
    .isUUID()
    .withMessage('Category ID must be a valid UUID'),
  body('compareAtPrice')
    .optional()
    .isFloat({ min: 0 })
    .withMessage('Compare price must be a positive number'),
  body('sku').optional().isString().trim(),
  body('brand').optional().isString().trim().isLength({ max: 100 }),
  body('description').optional().isString(),
  body('isFeatured').optional().isBoolean(),
];

const updateProductRules = [
  body('name').optional().trim().notEmpty().isLength({ max: 255 }),
  body('price').optional().isFloat({ min: 0 }).withMessage('Price must be a positive number'),
  body('stock').optional().isInt({ min: 0 }),
  body('categoryId').optional().isUUID().withMessage('Category ID must be a valid UUID'),
  body('compareAtPrice').optional().isFloat({ min: 0 }),
  body('sku').optional().isString().trim(),
  body('brand').optional().isString().trim().isLength({ max: 100 }),
  body('description').optional().isString(),
  body('isFeatured').optional().isBoolean(),
  body('isActive').optional().isBoolean(),
];

module.exports = { createProductRules, updateProductRules };
