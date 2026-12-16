const RestaurantSettings = require('../models/RestaurantSettings');
const { uploadImage } = require('../services/imageService');

const getSettingsAdmin = async (req, res, next) => {
  try {
    let settings = await RestaurantSettings.findOne();
    if (!settings) {
      settings = await RestaurantSettings.create({});
    }
    res.json({ settings });
  } catch (err) {
    next(err);
  }
};

const updateSettingsAdmin = async (req, res, next) => {
  try {
    let settings = await RestaurantSettings.findOne();
    if (!settings) {
      settings = new RestaurantSettings();
    }

    const fields = [
      'restaurantName',
      'tagline',
      'description',
      'address',
      'phone',
      'email',
      'mapLink',
      'openingTime',
      'closingTime',
      'bannerImage',
    ];

    for (const f of fields) {
      if (req.body[f] !== undefined) {
        settings[f] = req.body[f];
      }
    }

    if (req.body.isOpen !== undefined) {
      settings.isOpen =
        typeof req.body.isOpen === 'boolean'
          ? req.body.isOpen
          : req.body.isOpen === 'true';
    }

    if (req.body.taxPercentage !== undefined) {
      settings.taxPercentage = Number(req.body.taxPercentage);
    }

    if (req.file) {
      const uploaded = await uploadImage(req.file, 'spicecraft/branding');
      settings.logo = uploaded.url;
    } else if (req.body.logoUrl !== undefined) {
      settings.logo = req.body.logoUrl;
    }

    await settings.save();
    res.json({
      message: 'Restaurant settings updated successfully.',
      settings,
    });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getSettingsAdmin,
  updateSettingsAdmin,
};
