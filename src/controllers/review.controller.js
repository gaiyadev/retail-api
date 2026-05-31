const { Review, User, Product, Order, OrderItem } = require('../models');
const { Op } = require('sequelize');

/**
 * GET /api/products/:id/reviews
 */
exports.getProductReviews = async (req, res, next) => {
  try {
    const page = Math.max(1, parseInt(req.query.page) || 1);
    const limit = Math.min(50, parseInt(req.query.limit) || 20);
    const offset = (page - 1) * limit;

    const { count, rows } = await Review.findAndCountAll({
      where: { productId: req.params.id },
      limit,
      offset,
      order: [['createdAt', 'DESC']],
      include: [
        {
          model: User,
          as: 'user',
          attributes: ['id', 'firstName', 'lastName'],
        },
      ],
    });

    return res.json({
      success: true,
      data: rows,
      meta: { total: count, page, limit, pages: Math.ceil(count / limit) },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/products/:id/reviews
 */
exports.createReview = async (req, res, next) => {
  try {
    const product = await Product.findByPk(req.params.id);
    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }

    // Check if user already reviewed this product
    const existing = await Review.findOne({
      where: { productId: product.id, userId: req.user.id },
    });
    if (existing) {
      return res.status(409).json({
        success: false,
        message: 'You have already reviewed this product',
      });
    }

    // Check if verified purchase
    const hasPurchased = await OrderItem.findOne({
      where: { productId: product.id },
      include: [{
        model: Order,
        as: 'order',
        where: { userId: req.user.id, status: { [Op.in]: ['delivered', 'confirmed'] } },
        required: true,
      }],
    });

    const { rating, title, body } = req.body;
    const review = await Review.create({
      productId: product.id,
      userId: req.user.id,
      rating,
      title,
      body,
      isVerifiedPurchase: !!hasPurchased,
    });

    // Recalculate product average rating
    const allReviews = await Review.findAll({ where: { productId: product.id } });
    const avg = allReviews.reduce((sum, r) => sum + r.rating, 0) / allReviews.length;
    await product.update({
      averageRating: Math.round(avg * 10) / 10,
      reviewCount: allReviews.length,
    });

    return res.status(201).json({ success: true, message: 'Review submitted', data: review });
  } catch (error) {
    next(error);
  }
};

/**
 * DELETE /api/reviews/:id
 */
exports.deleteReview = async (req, res, next) => {
  try {
    const where = { id: req.params.id };
    if (req.user.role !== 'admin') where.userId = req.user.id;

    const review = await Review.findOne({ where });
    if (!review) {
      return res.status(404).json({ success: false, message: 'Review not found' });
    }

    const productId = review.productId;
    await review.destroy();

    // Recalculate rating
    const remaining = await Review.findAll({ where: { productId } });
    const avg = remaining.length
      ? remaining.reduce((sum, r) => sum + r.rating, 0) / remaining.length
      : 0;

    await Product.update(
      { averageRating: Math.round(avg * 10) / 10, reviewCount: remaining.length },
      { where: { id: productId } }
    );

    return res.json({ success: true, message: 'Review deleted' });
  } catch (error) {
    next(error);
  }
};
