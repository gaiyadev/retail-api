const { CartItem, Product, ProductImage } = require('../models');

/**
 * GET /api/cart
 */
exports.getCart = async (req, res, next) => {
  try {
    const items = await CartItem.findAll({
      where: { userId: req.user.id },
      include: [
        {
          model: Product,
          as: 'product',
          attributes: ['id', 'name', 'price', 'compareAtPrice', 'stock', 'isActive'],
          include: [
            {
              model: ProductImage,
              as: 'images',
              where: { isPrimary: true },
              required: false,
              limit: 1,
            },
          ],
        },
      ],
    });

    // Compute totals
    const subtotal = items.reduce((sum, item) => {
      return sum + parseFloat(item.product?.price || 0) * item.quantity;
    }, 0);

    return res.json({
      success: true,
      data: { items, subtotal: subtotal.toFixed(2), itemCount: items.length },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/cart
 */
exports.addToCart = async (req, res, next) => {
  try {
    const { productId, quantity } = req.body;

    const product = await Product.findOne({ where: { id: productId, isActive: true } });
    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }

    if (product.stock < quantity) {
      return res.status(400).json({
        success: false,
        message: `Only ${product.stock} unit(s) available`,
      });
    }

    // Upsert: if item exists, increment quantity
    const [item, created] = await CartItem.findOrCreate({
      where: { userId: req.user.id, productId },
      defaults: { quantity },
    });

    if (!created) {
      const newQty = Math.min(item.quantity + quantity, 100);
      if (newQty > product.stock) {
        return res.status(400).json({
          success: false,
          message: `Only ${product.stock} unit(s) available`,
        });
      }
      await item.update({ quantity: newQty });
    }

    return res.status(created ? 201 : 200).json({
      success: true,
      message: created ? 'Item added to cart' : 'Cart item quantity updated',
      data: item,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * PATCH /api/cart/:itemId
 */
exports.updateCartItem = async (req, res, next) => {
  try {
    const item = await CartItem.findOne({
      where: { id: req.params.itemId, userId: req.user.id },
    });

    if (!item) {
      return res.status(404).json({ success: false, message: 'Cart item not found' });
    }

    const { quantity } = req.body;
    if (!quantity || quantity < 1) {
      return res.status(400).json({ success: false, message: 'Quantity must be at least 1' });
    }

    const product = await Product.findByPk(item.productId);
    if (quantity > product.stock) {
      return res.status(400).json({
        success: false,
        message: `Only ${product.stock} unit(s) available`,
      });
    }

    await item.update({ quantity });
    return res.json({ success: true, message: 'Cart item updated', data: item });
  } catch (error) {
    next(error);
  }
};

/**
 * DELETE /api/cart/:itemId
 */
exports.removeCartItem = async (req, res, next) => {
  try {
    const item = await CartItem.findOne({
      where: { id: req.params.itemId, userId: req.user.id },
    });

    if (!item) {
      return res.status(404).json({ success: false, message: 'Cart item not found' });
    }

    await item.destroy();
    return res.json({ success: true, message: 'Item removed from cart' });
  } catch (error) {
    next(error);
  }
};

/**
 * DELETE /api/cart
 */
exports.clearCart = async (req, res, next) => {
  try {
    await CartItem.destroy({ where: { userId: req.user.id } });
    return res.json({ success: true, message: 'Cart cleared' });
  } catch (error) {
    next(error);
  }
};
