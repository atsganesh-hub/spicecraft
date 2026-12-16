const Food = require('../models/Food');
const { uploadImage, deleteImage } = require('../services/imageService');

const parseBool = (val, fallback = false) => {
  if (typeof val === 'boolean') return val;
  if (typeof val === 'string') return val.toLowerCase() === 'true';
  return fallback;
};

const getAllFoodsAdmin = async (req, res, next) => {
  try {
    const foods = await Food.find({}).sort({ createdAt: -1 });
    res.json({ foods });
  } catch (err) {
    next(err);
  }
};

const createFood = async (req, res, next) => {
  try {
    const {
      name,
      description,
      price,
      category,
      isVeg,
      isAvailable,
      isFamous,
      isTodaysSpecial,
      isPopular,
      imageUrl,
    } = req.body;

    if (!name || !description || !price || !category) {
      return res.status(400).json({ message: 'Name, description, price, and category are required.' });
    }

    let image = imageUrl ? imageUrl.trim() : '';
    let imagePublicId = '';

    if (req.file) {
      const uploaded = await uploadImage(req.file, 'spicecraft/foods');
      image = uploaded.url;
      imagePublicId = uploaded.publicId;
    }

    const food = await Food.create({
      name: name.trim(),
      description: description.trim(),
      price: Number(price),
      category,
      isVeg: parseBool(isVeg, true),
      image,
      imagePublicId,
      isAvailable: parseBool(isAvailable, true),
      isFamous: parseBool(isFamous, false),
      isTodaysSpecial: parseBool(isTodaysSpecial, false),
      isPopular: parseBool(isPopular, false),
    });

    res.status(201).json({ message: 'Dish added to menu.', food });
  } catch (err) {
    next(err);
  }
};

const updateFood = async (req, res, next) => {
  try {
    const food = await Food.findById(req.params.id);
    if (!food) {
      return res.status(404).json({ message: 'Dish not found.' });
    }

    const {
      name,
      description,
      price,
      category,
      isVeg,
      isAvailable,
      isFamous,
      isTodaysSpecial,
      isPopular,
      imageUrl,
    } = req.body;

    if (name !== undefined) food.name = name.trim();
    if (description !== undefined) food.description = description.trim();
    if (price !== undefined) food.price = Number(price);
    if (category !== undefined) food.category = category;
    if (isVeg !== undefined) food.isVeg = parseBool(isVeg, food.isVeg);
    if (isAvailable !== undefined) food.isAvailable = parseBool(isAvailable, food.isAvailable);
    if (isFamous !== undefined) food.isFamous = parseBool(isFamous, food.isFamous);
    if (isTodaysSpecial !== undefined)
      food.isTodaysSpecial = parseBool(isTodaysSpecial, food.isTodaysSpecial);
    if (isPopular !== undefined) food.isPopular = parseBool(isPopular, food.isPopular);

    if (req.file) {
      if (food.imagePublicId) {
        await deleteImage(food.imagePublicId);
      }
      const uploaded = await uploadImage(req.file, 'spicecraft/foods');
      food.image = uploaded.url;
      food.imagePublicId = uploaded.publicId;
    } else if (imageUrl !== undefined && imageUrl.trim()) {
      food.image = imageUrl.trim();
    }

    await food.save();
    res.json({ message: 'Dish updated successfully.', food });
  } catch (err) {
    next(err);
  }
};

const toggleFoodAvailability = async (req, res, next) => {
  try {
    const food = await Food.findById(req.params.id);
    if (!food) {
      return res.status(404).json({ message: 'Dish not found.' });
    }
    food.isAvailable = !food.isAvailable;
    await food.save();
    res.json({
      message: `${food.name} marked as ${food.isAvailable ? 'Available' : 'Out of Stock'}.`,
      food,
    });
  } catch (err) {
    next(err);
  }
};

const deleteFood = async (req, res, next) => {
  try {
    const food = await Food.findById(req.params.id);
    if (!food) {
      return res.status(404).json({ message: 'Dish not found.' });
    }
    if (food.imagePublicId) {
      await deleteImage(food.imagePublicId);
    }
    await food.deleteOne();
    res.json({ message: 'Dish removed from menu.' });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getAllFoodsAdmin,
  createFood,
  updateFood,
  toggleFoodAvailability,
  deleteFood,
};
