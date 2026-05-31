const { Category, Product } = require('../models');

/**
 * GET /api/categories
 */
exports.listCategories = async (req, res, next) => {
  try {
    const categories = await Category.findAll({
      where: { isActive: true, parentId: null },
      include: [{ model: Category, as: 'subcategories', where: { isActive: true }, required: false }],
      order: [['name', 'ASC']],
    });
    return res.json({ success: true, data: categories });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/categories/:id
 */
exports.getCategory = async (req, res, next) => {
  try {
    const category = await Category.findByPk(req.params.id, {
      include: [
        { model: Category, as: 'subcategories' },
        { model: Category, as: 'parent' },
      ],
    });
    if (!category) {
      return res.status(404).json({ success: false, message: 'Category not found' });
    }
    return res.json({ success: true, data: category });
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/categories — Admin only
 */
exports.createCategory = async (req, res, next) => {
  try {
    const { name, description, imageUrl, parentId } = req.body;

    if (parentId) {
      const parent = await Category.findByPk(parentId);
      if (!parent) {
        return res.status(404).json({ success: false, message: 'Parent category not found' });
      }
    }

    const category = await Category.create({ name, description, imageUrl, parentId });
    return res.status(201).json({ success: true, message: 'Category created', data: category });
  } catch (error) {
    next(error);
  }
};

/**
 * PATCH /api/categories/:id — Admin only
 */
exports.updateCategory = async (req, res, next) => {
  try {
    const category = await Category.findByPk(req.params.id);
    if (!category) {
      return res.status(404).json({ success: false, message: 'Category not found' });
    }

    const { name, description, imageUrl, isActive, parentId } = req.body;
    await category.update({ name, description, imageUrl, isActive, parentId });

    return res.json({ success: true, message: 'Category updated', data: category });
  } catch (error) {
    next(error);
  }
};

/**
 * DELETE /api/categories/:id — Admin only
 */
exports.deleteCategory = async (req, res, next) => {
  try {
    const category = await Category.findByPk(req.params.id);
    if (!category) {
      return res.status(404).json({ success: false, message: 'Category not found' });
    }

    // Soft-delete by deactivating instead of hard delete (protects product references)
    await category.update({ isActive: false });
    return res.json({ success: true, message: 'Category deactivated' });
  } catch (error) {
    next(error);
  }
};
