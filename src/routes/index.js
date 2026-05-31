const router = require('express').Router();

router.use('/auth', require('./auth.routes'));
router.use('/users', require('./user.routes'));
router.use('/categories', require('./category.routes'));
router.use('/products', require('./product.routes'));
router.use('/cart', require('./cart.routes'));
router.use('/addresses', require('./address.routes'));
router.use('/orders', require('./order.routes'));
router.use('/reviews', require('./review.routes'));

// API index
router.get('/', (req, res) => {
  res.json({
    success: true,
    message: 'Retail API v1.0',
    endpoints: {
      auth: '/api/auth',
      users: '/api/users',
      categories: '/api/categories',
      products: '/api/products',
      cart: '/api/cart',
      addresses: '/api/addresses',
      orders: '/api/orders',
      reviews: '/api/reviews',
    },
  });
});

module.exports = router;
