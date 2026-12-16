const Offer = require('../models/Offer');

const getAllOffersAdmin = async (req, res, next) => {
  try {
    const offers = await Offer.find({}).sort({ createdAt: -1 });
    res.json({ offers });
  } catch (err) {
    next(err);
  }
};

const createOffer = async (req, res, next) => {
  try {
    const { title, code, description, discountPercentage, minOrderAmount, validFrom, validUntil, isActive } =
      req.body;

    if (!title || !code || !discountPercentage || !validUntil) {
      return res.status(400).json({
        message: 'Title, code, discount percentage, and expiry date are required.',
      });
    }

    const offer = await Offer.create({
      title: title.trim(),
      code: code.trim().toUpperCase(),
      description: description ? description.trim() : '',
      discountPercentage: Number(discountPercentage),
      minOrderAmount: Number(minOrderAmount) || 0,
      validFrom: validFrom ? new Date(validFrom) : new Date(),
      validUntil: new Date(validUntil),
      isActive: isActive !== undefined ? Boolean(isActive) : true,
    });

    res.status(201).json({ message: 'Offer created successfully.', offer });
  } catch (err) {
    next(err);
  }
};

const updateOffer = async (req, res, next) => {
  try {
    const offer = await Offer.findById(req.params.id);
    if (!offer) {
      return res.status(404).json({ message: 'Offer not found.' });
    }

    const { title, code, description, discountPercentage, minOrderAmount, validFrom, validUntil, isActive } =
      req.body;

    if (title !== undefined) offer.title = title.trim();
    if (code !== undefined) offer.code = code.trim().toUpperCase();
    if (description !== undefined) offer.description = description.trim();
    if (discountPercentage !== undefined) offer.discountPercentage = Number(discountPercentage);
    if (minOrderAmount !== undefined) offer.minOrderAmount = Number(minOrderAmount);
    if (validFrom !== undefined) offer.validFrom = new Date(validFrom);
    if (validUntil !== undefined) offer.validUntil = new Date(validUntil);
    if (isActive !== undefined) offer.isActive = Boolean(isActive);

    await offer.save();
    res.json({ message: 'Offer updated successfully.', offer });
  } catch (err) {
    next(err);
  }
};

const deleteOffer = async (req, res, next) => {
  try {
    const offer = await Offer.findByIdAndDelete(req.params.id);
    if (!offer) {
      return res.status(404).json({ message: 'Offer not found.' });
    }
    res.json({ message: 'Offer deleted.' });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getAllOffersAdmin,
  createOffer,
  updateOffer,
  deleteOffer,
};
