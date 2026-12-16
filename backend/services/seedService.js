const User = require('../models/User');
const Food = require('../models/Food');
const Table = require('../models/Table');
const Offer = require('../models/Offer');
const Review = require('../models/Review');
const RestaurantSettings = require('../models/RestaurantSettings');

const INITIAL_FOODS = [
  {
    name: 'Hyderabadi Royal Dum Biryani',
    description: 'Long-grain aged basmati rice slow-cooked with saffron, caramelized onions, and aromatic royal spices.',
    price: 340,
    category: 'Biryani',
    isVeg: false,
    image: 'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&w=800&q=80',
    isAvailable: true,
    isFamous: true,
    isTodaysSpecial: true,
    isPopular: true,
    averageRating: 4.9,
    totalReviews: 2,
  },
  {
    name: 'Subz Zafrani Veg Biryani',
    description: 'Fragrant basmati rice layered with spiced seasonal vegetables, paneer cubes, mint, and rose water.',
    price: 260,
    category: 'Biryani',
    isVeg: true,
    image: 'https://images.unsplash.com/photo-1642821373181-696a54913e93?auto=format&fit=crop&w=800&q=80',
    isAvailable: true,
    isFamous: true,
    isTodaysSpecial: false,
    isPopular: true,
    averageRating: 4.7,
    totalReviews: 1,
  },
  {
    name: 'Smoky Paneer Tikka Platter',
    description: 'Charcoal-grilled cottage cheese marinated in hung curd, Kashmiri chili, and roasted cumin, served with mint chutney.',
    price: 240,
    category: 'Starters',
    isVeg: true,
    image: 'https://images.unsplash.com/photo-1567188040759-fb8a883dc6d8?auto=format&fit=crop&w=800&q=80',
    isAvailable: true,
    isFamous: true,
    isTodaysSpecial: true,
    isPopular: true,
    averageRating: 4.8,
    totalReviews: 1,
  },
  {
    name: 'Tandoori Pepper Chicken Tikka',
    description: 'Tender boneless chicken morsels roasted in a clay tandoor with cracked black pepper and garlic butter.',
    price: 290,
    category: 'Starters',
    isVeg: false,
    image: 'https://images.unsplash.com/photo-1599487488170-d11ec9c172f0?auto=format&fit=crop&w=800&q=80',
    isAvailable: true,
    isFamous: false,
    isTodaysSpecial: true,
    isPopular: true,
    averageRating: 4.8,
    totalReviews: 0,
  },
  {
    name: 'Grand Heritage Veg Thali',
    description: 'Complete homestyle meal with dal makhani, paneer butter masala, seasonal sabzi, 2 butter naan, jeera rice, and gulab jamun.',
    price: 310,
    category: 'Meals',
    isVeg: true,
    image: 'https://images.unsplash.com/photo-1585937421612-70a008356fbe?auto=format&fit=crop&w=800&q=80',
    isAvailable: true,
    isFamous: true,
    isTodaysSpecial: false,
    isPopular: true,
    averageRating: 4.7,
    totalReviews: 0,
  },
  {
    name: 'Old Delhi Butter Chicken & Naan',
    description: 'Velvety tomato-cashew gravy simmered with char-grilled chicken and served alongside two garlic butter naans.',
    price: 360,
    category: 'Meals',
    isVeg: false,
    image: 'https://images.unsplash.com/photo-1603894584373-5ac82b2ae398?auto=format&fit=crop&w=800&q=80',
    isAvailable: true,
    isFamous: true,
    isTodaysSpecial: true,
    isPopular: true,
    averageRating: 4.9,
    totalReviews: 0,
  },
  {
    name: 'Crispy Chili Garlic Hakka Noodles',
    description: 'Wok-tossed noodles with bell peppers, spring onions, baby corn, and house-made roasted chili garlic sauce.',
    price: 210,
    category: 'Chinese',
    isVeg: true,
    image: 'https://images.unsplash.com/photo-1585032226651-759b368d7246?auto=format&fit=crop&w=800&q=80',
    isAvailable: true,
    isFamous: false,
    isTodaysSpecial: false,
    isPopular: true,
    averageRating: 4.5,
    totalReviews: 0,
  },
  {
    name: 'Dragon Chicken Manchurian Bowl',
    description: 'Crispy chicken tossed in fiery Manchurian glaze served with fragrant burnt-garlic fried rice.',
    price: 275,
    category: 'Chinese',
    isVeg: false,
    image: 'https://images.unsplash.com/photo-1512058564366-18510be2db19?auto=format&fit=crop&w=800&q=80',
    isAvailable: true,
    isFamous: false,
    isTodaysSpecial: false,
    isPopular: false,
    averageRating: 4.6,
    totalReviews: 0,
  },
  {
    name: 'Saffron Pistachio Gulab Jamun',
    description: 'Warm khoya dumplings soaked in cardamom-saffron sugar syrup, garnished with toasted pistachios.',
    price: 130,
    category: 'Desserts',
    isVeg: true,
    image: 'https://images.unsplash.com/photo-1666190092159-3171cf0fbb12?auto=format&fit=crop&w=800&q=80',
    isAvailable: true,
    isFamous: true,
    isTodaysSpecial: false,
    isPopular: true,
    averageRating: 4.9,
    totalReviews: 0,
  },
  {
    name: 'Belgian Dark Chocolate Lava Cake',
    description: 'Freshly baked warm chocolate cake with a molten dark ganache center and vanilla bean drizzle.',
    price: 170,
    category: 'Desserts',
    isVeg: true,
    image: 'https://images.unsplash.com/photo-1624353365286-3f8d62daad51?auto=format&fit=crop&w=800&q=80',
    isAvailable: true,
    isFamous: false,
    isTodaysSpecial: true,
    isPopular: false,
    averageRating: 4.8,
    totalReviews: 0,
  },
  {
    name: 'Artisanal Mango Kesar Lassi',
    description: 'Thick churned yogurt blended with Alphonso mango pulp, saffron strands, and crushed green cardamom.',
    price: 110,
    category: 'Drinks',
    isVeg: true,
    image: 'https://images.unsplash.com/photo-1546173159-315724a31696?auto=format&fit=crop&w=800&q=80',
    isAvailable: true,
    isFamous: false,
    isTodaysSpecial: true,
    isPopular: true,
    averageRating: 4.8,
    totalReviews: 0,
  },
  {
    name: 'Mint Cucumber Masala Cooler',
    description: 'Sparkling chilled refresher crafted with garden mint, roasted cumin, lime juice, and black salt.',
    price: 95,
    category: 'Drinks',
    isVeg: true,
    image: 'https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?auto=format&fit=crop&w=800&q=80',
    isAvailable: true,
    isFamous: false,
    isTodaysSpecial: false,
    isPopular: false,
    averageRating: 4.5,
    totalReviews: 0,
  },
];

const ensureDefaultAdmin = async () => {
  const adminEmail = (process.env.ADMIN_EMAIL || 'admin@spicecraft.com').toLowerCase();
  const existingAdmin = await User.findOne({ role: 'ADMIN' });
  if (!existingAdmin) {
    await User.create({
      name: process.env.ADMIN_NAME || 'SpiceCraft Admin',
      email: adminEmail,
      password: process.env.ADMIN_PASSWORD || 'Admin@12345',
      role: 'ADMIN',
      phone: '+91 98765 00000',
      address: 'SpiceCraft Headquarters',
    });
    console.log(`Initial Admin account provisioned: ${adminEmail}`);
  }
};

const seedInitialData = async () => {
  await ensureDefaultAdmin();

  const settingsCount = await RestaurantSettings.countDocuments();
  if (settingsCount === 0) {
    await RestaurantSettings.create({
      restaurantName: 'SpiceCraft Kitchen',
      tagline: 'Authentic Heritage Flavors & Craft Dining',
      description:
        'A warm neighborhood kitchen serving slow-cooked biryanis, smoky tandoori starters, comforting homestyle meals, and handcrafted desserts — freshly prepared to order for dine-in and takeaway.',
      bannerImage:
        'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=1400&q=80',
      address: '42 Heritage Spice Lane, Indiranagar, Bengaluru 560038',
      phone: '+91 98765 43210',
      email: 'hello@spicecraft.com',
      mapLink: 'https://maps.google.com/?q=Indiranagar,Bengaluru',
      openingTime: '11:00 AM',
      closingTime: '11:00 PM',
      isOpen: true,
      taxPercentage: 5,
    });
  }

  const foodCount = await Food.countDocuments();
  let seededFoods = [];
  if (foodCount === 0) {
    seededFoods = await Food.insertMany(INITIAL_FOODS);
  }

  const tableCount = await Table.countDocuments();
  if (tableCount === 0) {
    await Table.insertMany([
      { tableNumber: 'T-01', capacity: 2, location: 'Window Alcove', status: 'Available' },
      { tableNumber: 'T-02', capacity: 2, location: 'Window Alcove', status: 'Available' },
      { tableNumber: 'T-03', capacity: 4, location: 'Main Dining Hall', status: 'Available' },
      { tableNumber: 'T-04', capacity: 4, location: 'Main Dining Hall', status: 'Available' },
      { tableNumber: 'T-05', capacity: 4, location: 'Garden Courtyard', status: 'Available' },
      { tableNumber: 'T-06', capacity: 6, location: 'Family Lounge', status: 'Available' },
      { tableNumber: 'T-07', capacity: 6, location: 'Family Lounge', status: 'Available' },
      { tableNumber: 'T-08', capacity: 8, location: 'Private Chef Table', status: 'Available' },
    ]);
  }

  const offerCount = await Offer.countDocuments();
  if (offerCount === 0) {
    const now = new Date();
    const nextMonth = new Date(now.getTime() + 60 * 86400000);
    await Offer.insertMany([
      {
        title: 'Welcome Feast 15% Off',
        code: 'WELCOME15',
        description: 'Enjoy 15% off on Dine-in & Takeaway orders above ₹250.',
        discountPercentage: 15,
        minOrderAmount: 250,
        validFrom: new Date(now.getTime() - 86400000),
        validUntil: nextMonth,
        isActive: true,
      },
      {
        title: 'Weekend Family Combo 20% Off',
        code: 'FAMILY20',
        description: 'Flat 20% discount on family orders of ₹700 or more.',
        discountPercentage: 20,
        minOrderAmount: 700,
        validFrom: new Date(now.getTime() - 86400000),
        validUntil: nextMonth,
        isActive: true,
      },
    ]);
  }

  // Ensure a sample customer + genuine initial reviews exist for the welcome/reviews showcase
  const sampleCustomerEmail = 'ananya@example.com';
  let sampleUser = await User.findOne({ email: sampleCustomerEmail });
  if (!sampleUser && (await User.countDocuments({ role: 'USER' })) === 0) {
    sampleUser = await User.create({
      name: 'Ananya Sharma',
      email: sampleCustomerEmail,
      password: 'User@12345',
      role: 'USER',
      phone: '+91 98111 22334',
      address: '12 Palm Avenue, Indiranagar',
    });
  }

  if ((await Review.countDocuments()) === 0 && sampleUser) {
    const foods = seededFoods.length ? seededFoods : await Food.find().limit(3);
    const reviewsToCreate = [
      {
        user: sampleUser._id,
        food: null,
        rating: 5,
        comment: 'Warm hospitality, spotless dining room, and the fastest takeaway pickup in town.',
        isAppropriate: true,
      },
    ];
    if (foods[0]) {
      reviewsToCreate.push({
        user: sampleUser._id,
        food: foods[0]._id,
        rating: 5,
        comment: 'The Hyderabadi Royal Dum Biryani aroma is unforgettable. Generous portions too!',
        isAppropriate: true,
      });
    }
    if (foods[2]) {
      reviewsToCreate.push({
        user: sampleUser._id,
        food: foods[2]._id,
        rating: 5,
        comment: 'Charcoal smoky flavor on the Paneer Tikka Platter is spot on.',
        isAppropriate: true,
      });
    }
    await Review.insertMany(reviewsToCreate);
  }
};

module.exports = { seedInitialData, ensureDefaultAdmin };
