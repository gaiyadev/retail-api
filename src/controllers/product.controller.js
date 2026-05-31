const { Product, Category, ProductImage } = require('../models');
const { Op } = require('sequelize');

/**
 * GET /api/products
 * Query params: page, limit, search, categoryId, minPrice, maxPrice, sort, order, featured
 */
exports.listProducts = async (req, res, next) => {
  try {
    const page = Math.max(1, parseInt(req.query.page) || 1);
    const limit = Math.min(100, parseInt(req.query.limit) || 20);
    const offset = (page - 1) * limit;

    const where = { isActive: true };

    if (req.query.search) {
      where[Op.or] = [
        { name: { [Op.like]: `%${req.query.search}%` } },
        { brand: { [Op.like]: `%${req.query.search}%` } },
        { description: { [Op.like]: `%${req.query.search}%` } },
      ];
    }

    if (req.query.categoryId) where.categoryId = req.query.categoryId;
    if (req.query.featured === 'true') where.isFeatured = true;

    if (req.query.minPrice || req.query.maxPrice) {
      where.price = {};
      if (req.query.minPrice) where.price[Op.gte] = parseFloat(req.query.minPrice);
      if (req.query.maxPrice) where.price[Op.lte] = parseFloat(req.query.maxPrice);
    }

    const sortField = ['price', 'name', 'createdAt', 'averageRating'].includes(req.query.sort)
      ? req.query.sort
      : 'createdAt';
    const sortDir = req.query.order === 'asc' ? 'ASC' : 'DESC';

    const { count, rows } = await Product.findAndCountAll({
      where,
      limit,
      offset,
      order: [[sortField, sortDir]],
      include: [
        { model: Category, as: 'category', attributes: ['id', 'name', 'slug'] },
        {
          model: ProductImage,
          as: 'images',
          where: { isPrimary: true },
          required: false,
          limit: 1,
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
 * GET /api/products/:id
 */
exports.getProduct = async (req, res, next) => {
  try {
    const product = await Product.findOne({
      where: { id: req.params.id, isActive: true },
      include: [
        { model: Category, as: 'category' },
        { model: ProductImage, as: 'images', order: [['sortOrder', 'ASC']] },
      ],
    });

    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }

    return res.json({ success: true, data: product });
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/products — Admin only
 */
exports.createProduct = async (req, res, next) => {
  try {
    const {
      name, description, price, compareAtPrice, stock, sku,
      brand, weight, categoryId, isFeatured, images,
    } = req.body;

    const product = await Product.create({
      name, description, price, compareAtPrice, stock, sku,
      brand, weight, categoryId, isFeatured,
    });

    // Optionally attach images array: [{ url, altText, isPrimary }]
    if (Array.isArray(images) && images.length > 0) {
      const imageData = images.map((img, i) => ({
        ...img,
        productId: product.id,
        sortOrder: img.sortOrder ?? i,
      }));
      await ProductImage.bulkCreate(imageData);
    }

    const full = await Product.findByPk(product.id, {
      include: [{ model: ProductImage, as: 'images' }],
    });

    return res.status(201).json({ success: true, message: 'Product created', data: full });
  } catch (error) {
    next(error);
  }
};

/**
 * PATCH /api/products/:id — Admin only
 */
exports.updateProduct = async (req, res, next) => {
  try {
    const product = await Product.findByPk(req.params.id);
    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }

    const fields = [
      'name', 'description', 'price', 'compareAtPrice', 'stock',
      'sku', 'brand', 'weight', 'categoryId', 'isFeatured', 'isActive',
    ];

    const updates = {};
    fields.forEach((f) => { if (req.body[f] !== undefined) updates[f] = req.body[f]; });

    await product.update(updates);
    return res.json({ success: true, message: 'Product updated', data: product });
  } catch (error) {
    next(error);
  }
};

/**
 * DELETE /api/products/:id — Admin only
 */
exports.deleteProduct = async (req, res, next) => {
  try {
    const product = await Product.findByPk(req.params.id);
    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }

    // Soft delete
    await product.update({ isActive: false });
    return res.json({ success: true, message: 'Product removed from store' });
  } catch (error) {
    next(error);
  }
};
