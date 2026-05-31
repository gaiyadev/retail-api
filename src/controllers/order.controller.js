const { sequelize, Order, OrderItem, CartItem, Product, Address, ProductImage } = require('../models');

const SHIPPING_FEE = 1500; // ₦1,500 flat rate

/**
 * GET /api/orders
 */
exports.listOrders = async (req, res, next) => {
  try {
    const page = Math.max(1, parseInt(req.query.page) || 1);
    const limit = Math.min(50, parseInt(req.query.limit) || 20);
    const offset = (page - 1) * limit;

    const where = req.user.role === 'admin' ? {} : { userId: req.user.id };
    if (req.query.status) where.status = req.query.status;

    const { count, rows } = await Order.findAndCountAll({
      where,
      limit,
      offset,
      order: [['createdAt', 'DESC']],
      include: [{ model: OrderItem, as: 'items' }],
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
 * GET /api/orders/:id
 */
exports.getOrder = async (req, res, next) => {
  try {
    const where = { id: req.params.id };
    if (req.user.role !== 'admin') where.userId = req.user.id;

    const order = await Order.findOne({
      where,
      include: [
        {
          model: OrderItem,
          as: 'items',
          include: [{ model: Product, as: 'product', attributes: ['id', 'name', 'slug'] }],
        },
      ],
    });

    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    return res.json({ success: true, data: order });
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/orders — Checkout: creates order from cart
 */
exports.createOrder = async (req, res, next) => {
  const t = await sequelize.transaction();

  try {
    const { addressId, paymentMethod, notes } = req.body;

    // Fetch user's cart
    const cartItems = await CartItem.findAll({
      where: { userId: req.user.id },
      include: [
        {
          model: Product,
          as: 'product',
          include: [{ model: ProductImage, as: 'images', where: { isPrimary: true }, required: false, limit: 1 }],
        },
      ],
      transaction: t,
    });

    if (!cartItems.length) {
      await t.rollback();
      return res.status(400).json({ success: false, message: 'Your cart is empty' });
    }

    // Validate address
    const address = await Address.findOne({ where: { id: addressId, userId: req.user.id }, transaction: t });
    if (!address) {
      await t.rollback();
      return res.status(404).json({ success: false, message: 'Delivery address not found' });
    }

    // Validate stock and compute totals
    const orderItemsData = [];
    let subtotal = 0;

    for (const item of cartItems) {
      const product = item.product;
      if (!product || !product.isActive) {
        await t.rollback();
        return res.status(400).json({
          success: false,
          message: `Product "${item.productName || item.productId}" is no longer available`,
        });
      }

      if (product.stock < item.quantity) {
        await t.rollback();
        return res.status(400).json({
          success: false,
          message: `Insufficient stock for "${product.name}". Available: ${product.stock}`,
        });
      }

      const lineTotal = parseFloat(product.price) * item.quantity;
      subtotal += lineTotal;

      orderItemsData.push({
        productId: product.id,
        productName: product.name,
        productSku: product.sku,
        productImage: product.images?.[0]?.url || null,
        unitPrice: parseFloat(product.price),
        quantity: item.quantity,
        subtotal: lineTotal,
      });
    }

    const total = subtotal + SHIPPING_FEE;

    // Create order
    const order = await Order.create({
      userId: req.user.id,
      status: 'pending',
      paymentStatus: 'unpaid',
      paymentMethod: paymentMethod || 'card',
      subtotal,
      shippingFee: SHIPPING_FEE,
      discount: 0,
      total,
      shippingAddress: address.toJSON(),
      notes,
    }, { transaction: t });

    // Create order items and decrement stock
    for (const itemData of orderItemsData) {
      await OrderItem.create({ orderId: order.id, ...itemData }, { transaction: t });
      await Product.decrement('stock', {
        by: itemData.quantity,
        where: { id: itemData.productId },
        transaction: t,
      });
    }

    // Clear cart
    await CartItem.destroy({ where: { userId: req.user.id }, transaction: t });

    await t.commit();

    const fullOrder = await Order.findByPk(order.id, {
      include: [{ model: OrderItem, as: 'items' }],
    });

    return res.status(201).json({
      success: true,
      message: 'Order placed successfully',
      data: fullOrder,
    });
  } catch (error) {
    await t.rollback();
    next(error);
  }
};

/**
 * PATCH /api/orders/:id/status — Admin only
 */
exports.updateOrderStatus = async (req, res, next) => {
  try {
    const { status, paymentStatus } = req.body;
    const validStatuses = ['pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled', 'refunded'];

    if (status && !validStatuses.includes(status)) {
      return res.status(400).json({ success: false, message: 'Invalid status' });
    }

    const order = await Order.findByPk(req.params.id);
    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    const updates = {};
    if (status) updates.status = status;
    if (paymentStatus) updates.paymentStatus = paymentStatus;
    if (status === 'delivered') updates.deliveredAt = new Date();

    await order.update(updates);
    return res.json({ success: true, message: 'Order status updated', data: order });
  } catch (error) {
    next(error);
  }
};

/**
 * DELETE /api/orders/:id — Cancel order (user can only cancel pending)
 */
exports.cancelOrder = async (req, res, next) => {
  try {
    const where = { id: req.params.id };
    if (req.user.role !== 'admin') where.userId = req.user.id;

    const order = await Order.findOne({ where });
    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    if (req.user.role !== 'admin' && order.status !== 'pending') {
      return res.status(400).json({
        success: false,
        message: 'Only pending orders can be cancelled',
      });
    }

    await order.update({ status: 'cancelled' });
    return res.json({ success: true, message: 'Order cancelled', data: order });
  } catch (error) {
    next(error);
  }
};
