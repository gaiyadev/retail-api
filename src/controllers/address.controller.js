const { Address } = require('../models');

/**
 * GET /api/addresses
 */
exports.listAddresses = async (req, res, next) => {
  try {
    const addresses = await Address.findAll({
      where: { userId: req.user.id },
      order: [['isDefault', 'DESC'], ['createdAt', 'DESC']],
    });
    return res.json({ success: true, data: addresses });
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/addresses
 */
exports.createAddress = async (req, res, next) => {
  try {
    const { fullName, phone, addressLine1, addressLine2, city, state, postalCode, country, label, isDefault } = req.body;

    // If this is set as default, unset all others
    if (isDefault) {
      await Address.update({ isDefault: false }, { where: { userId: req.user.id } });
    }

    const address = await Address.create({
      userId: req.user.id,
      fullName, phone, addressLine1, addressLine2,
      city, state, postalCode, country, label,
      isDefault: isDefault || false,
    });

    return res.status(201).json({ success: true, message: 'Address added', data: address });
  } catch (error) {
    next(error);
  }
};

/**
 * PATCH /api/addresses/:id
 */
exports.updateAddress = async (req, res, next) => {
  try {
    const address = await Address.findOne({
      where: { id: req.params.id, userId: req.user.id },
    });

    if (!address) {
      return res.status(404).json({ success: false, message: 'Address not found' });
    }

    if (req.body.isDefault) {
      await Address.update({ isDefault: false }, { where: { userId: req.user.id } });
    }

    await address.update(req.body);
    return res.json({ success: true, message: 'Address updated', data: address });
  } catch (error) {
    next(error);
  }
};

/**
 * DELETE /api/addresses/:id
 */
exports.deleteAddress = async (req, res, next) => {
  try {
    const address = await Address.findOne({
      where: { id: req.params.id, userId: req.user.id },
    });

    if (!address) {
      return res.status(404).json({ success: false, message: 'Address not found' });
    }

    await address.destroy();
    return res.json({ success: true, message: 'Address deleted' });
  } catch (error) {
    next(error);
  }
};
