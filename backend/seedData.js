// Seeds sample data for development/testing. Safe to re-run: it upserts by name/slug/email
// and never deletes anything.   Usage:  npm run seed:data
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import bcrypt from 'bcryptjs';
import path from 'path';
import { fileURLToPath } from 'url';
import Category from './models/Category.js';
import Product from './models/Product.js';
import User from './models/User.js';
import Order from './models/Order.js';
import Review from './models/Review.js';
import Enquiry from './models/Enquiry.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.join(__dirname, '../.env') });

// Self-contained placeholder artwork (no network or uploads needed)
const art = (label, color) => {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="450" viewBox="0 0 600 450"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${color}"/><stop offset="1" stop-color="#FAF7F0"/></linearGradient></defs><rect width="600" height="450" fill="url(#g)"/><text x="300" y="235" font-family="Georgia,serif" font-size="34" text-anchor="middle" fill="#46523D">${label}</text></svg>`;
  return 'data:image/svg+xml;base64,' + Buffer.from(svg).toString('base64');
};

const CATEGORIES = [
  ['Wedding', 'wedding', 'Elegant gifts for the special couple.', '#e0c9a3'],
  ['Birthday', 'birthday', 'Celebrate another wonderful year.', '#d4a373'],
  ['Anniversary', 'anniversary', 'Cherish the moments together.', '#ccd5ae'],
  ['Baby Shower', 'baby-shower', 'Welcome the little one in style.', '#bde0fe'],
  ['Corporate', 'corporate', 'Refined gifting for clients and teams.', '#b8c0a8'],
  ['Festive', 'festive', 'Hampers for every festival.', '#e9c46a'],
];

// [name, price, category slug, description]
const READY_MADE = [
  ['Royal Wedding Hamper', 3499, 'wedding', 'Silk box with dry fruits, chocolates, rose petals and a keepsake candle.'],
  ['Couple Bliss Hamper', 2599, 'wedding', 'A his-and-hers set with perfume minis, truffles and flowers.'],
  ['Birthday Bash Hamper', 1599, 'birthday', 'Cake mix, chocolates, balloons and a greeting card.'],
  ['Little Surprise Box', 999, 'birthday', 'A compact box of treats with a handwritten note.'],
  ['Forever Together Hamper', 2999, 'anniversary', 'Red roses, premium chocolates and a scented candle.'],
  ['Golden Years Hamper', 2299, 'anniversary', 'Tea, cookies, a photo frame and fresh flowers.'],
  ['Little Star Hamper', 1899, 'baby-shower', 'Soft toy, baby skincare set and keepsake blanket.'],
  ['Welcome Baby Box', 1299, 'baby-shower', 'Rattle, muslin swaddle and organic baby wash.'],
  ['Executive Gift Box', 2799, 'corporate', 'Leather diary, pen, gourmet snacks and a mug.'],
  ['Team Appreciation Box', 1399, 'corporate', 'Assorted nuts, cookies and a thank-you card.'],
  ['Diwali Delight Hamper', 2499, 'festive', 'Sweets, dry fruits, diya set and rangoli colours.'],
  ['Festive Cheer Hamper', 1799, 'festive', 'Chocolates, cookies and decorative lights.'],
];

// [name, price, productType, color]
const CUSTOM_ITEMS = [
  ['Classic Kraft Box', 150, 'Box', '#d9c5a0'], ['Gold Gift Box', 300, 'Box', '#e5c97a'], ['Premium Silk Box', 450, 'Box', '#c9b8d6'],
  ['Dark Chocolate Pack', 250, 'Chocolate', '#8d6e63'], ['Assorted Truffles', 350, 'Chocolate', '#a1887f'], ['Ferrero Rocher Box', 500, 'Chocolate', '#bca28a'],
  ['Silk Scarf', 600, 'Dress', '#f4a6b8'], ['Embroidered Kurti', 1200, 'Dress', '#e8a0a0'],
  ['Red Roses Bouquet', 500, 'Flower', '#e57373'], ['Mixed Seasonal Flowers', 400, 'Flower', '#f48fb1'], ['Orchid Stem', 700, 'Flower', '#ce93d8'],
  ['Floral Perfume 50ml', 900, 'Perfume', '#b39ddb'], ['Woody Cologne 50ml', 1100, 'Perfume', '#90a4ae'],
  ['Teddy Bear Small', 350, 'Teddy', '#d7b899'], ['Teddy Bear Large', 800, 'Teddy', '#c8a27a'],
  ['Face Care Kit', 750, 'Skincare', '#a5d6a7'], ['Body Butter Set', 650, 'Skincare', '#c5e1a5'],
  ['Pearl Earrings', 550, 'Accessories', '#eceff1'], ['Handmade Photo Frame', 300, 'Accessories', '#ffe0b2'],
  ['Scented Candle', 280, 'Other', '#ffe082'], ['Greeting Card Set', 120, 'Other', '#ffccbc'],
];

const run = async () => {
  if (!process.env.MONGODB_URI) throw new Error('MONGODB_URI is not set');
  await mongoose.connect(process.env.MONGODB_URI);
  console.log(`Seeding database "${mongoose.connection.name}" on ${mongoose.connection.host}`);

  // Categories
  const catBySlug = {};
  for (const [name, slug, description, color] of CATEGORIES) {
    catBySlug[slug] = await Category.findOneAndUpdate(
      { slug },
      { name, slug, description, image: art(name, color), isActive: true },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );
  }

  // Ready-made products
  for (const [name, price, slug, description] of READY_MADE) {
    await Product.findOneAndUpdate(
      { name },
      { name, price, description, category: catBySlug[slug]._id, productType: 'Ready-Made', isCustomizable: false, isAvailable: true, stockCount: 20, images: [art(name, '#e0c9a3')] },
      { upsert: true, new: true }
    );
  }

  // Customizable items for the hamper builder
  for (const [name, price, productType, color] of CUSTOM_ITEMS) {
    await Product.findOneAndUpdate(
      { name },
      { name, price, productType, description: `${name} for your custom hamper.`, isCustomizable: true, isAvailable: true, stockCount: 50, images: [art(name, color)] },
      { upsert: true, new: true }
    );
  }

  // Users: admin (from .env, same as seedAdmin) + test customers
  const adminName = process.env.ADMIN_USERNAME || 'admin';
  if (!(await User.findOne({ name: adminName, role: 'admin' }))) {
    await User.create({
      name: adminName, email: 'admin@nelyhampers.com', phone: '0000000000', role: 'admin',
      passwordHash: await bcrypt.hash(process.env.ADMIN_PASSWORD || '12345', 10),
    });
  }
  const customers = [];
  for (const [name, email, phone] of [['Test Customer', 'customer@test.local', '9876500001'], ['Anita Sharma', 'anita@test.local', '9876500002']]) {
    let u = await User.findOne({ email });
    if (!u) u = await User.create({ name, email, phone, role: 'customer', passwordHash: await bcrypt.hash('Test@1234', 10) });
    customers.push(u);
  }

  // Reviews
  const reviews = [
    ['Anita Sharma', 5, 'Beautiful packaging and my sister loved the wedding hamper!', true],
    ['Rohan Mehta', 5, 'Custom hamper was exactly what I imagined. Quick WhatsApp replies too.', true],
    ['Priya Nair', 4, 'Lovely chocolates and flowers, delivered on time.', true],
    ['Karthik S', 5, 'Great value for the anniversary hamper.', true],
    ['Meera Iyer', 4, 'Thoughtful curation. Will order again.', true],
    ['Guest User', 3, 'Waiting for admin approval - this one should not show publicly.', false],
  ];
  for (const [customerName, rating, review, isApproved] of reviews) {
    await Review.findOneAndUpdate({ customerName, review }, { customerName, rating, review, isApproved }, { upsert: true });
  }

  // Enquiries
  const enquiries = [
    ['Divya R', '9876511111', 'divya@test.local', 'Wedding', '5000', 'Looking for 20 return-gift hampers.', 'New'],
    ['Suresh K', '9876522222', '', 'Corporate', '15000', 'Diwali gifts for 30 employees.', 'Contacted'],
    ['Neha P', '9876533333', 'neha@test.local', 'Birthday', '2000', 'Surprise hamper for my husband.', 'In Progress'],
  ];
  for (const [customerName, phone, email, occasion, budget, message, status] of enquiries) {
    await Enquiry.findOneAndUpdate({ customerName, phone }, { customerName, phone, email, occasion, budget, message, status }, { upsert: true });
  }

  // Sample orders for the test customer (skipped if the seed orders already exist)
  if (!(await Order.findOne({ orderNumber: /^NH-SEED-/ }))) {
    const rm = await Product.find({ productType: 'Ready-Made' }).limit(2);
    const items = await Product.find({ isCustomizable: true, name: { $in: ['Gold Gift Box', 'Dark Chocolate Pack', 'Red Roses Bouquet'] } });
    const day = (n) => new Date(Date.now() + n * 86400000);
    const customer = customers[0]._id;
    const base = { customer, customerPhone: '9876500001', contactPreference: 'WhatsApp' };

    await Order.create({
      ...base, orderNumber: 'NH-SEED-1', orderType: 'Ready-Made', status: 'New', deliveryDate: day(5),
      recipientName: 'Priya', deliveryAddress: '12 MG Road, Chennai', giftMessage: 'Happy wedding!',
      products: [{ product: rm[0]._id, name: rm[0].name, price: rm[0].price, quantity: 1 }], totalAmount: rm[0].price,
    });
    await Order.create({
      ...base, orderNumber: 'NH-SEED-2', orderType: 'Ready-Made', status: 'Delivered', deliveryDate: day(-3),
      recipientName: 'Ravi', deliveryAddress: '5 Park Street, Bengaluru',
      products: [{ product: rm[1]._id, name: rm[1].name, price: rm[1].price, quantity: 2 }], totalAmount: rm[1].price * 2,
    });
    const total = items.reduce((s, p) => s + p.price, 0);
    await Order.create({
      ...base, orderNumber: 'NH-SEED-3', orderType: 'Custom', status: 'Confirmed', deliveryDate: day(8),
      occasion: 'Birthday', budget: 1500, otherItemsNote: 'Please add a scented candle and a handwritten card.',
      recipientName: 'Karan', deliveryAddress: '44 Lake View, Mumbai', specialInstructions: 'Gold ribbon please.',
      customItems: items.map((p) => ({ product: p._id, name: p.name, price: p.price, itemType: p.productType, quantity: 1 })), totalAmount: total,
    });
  }

  const counts = {
    categories: await Category.countDocuments(), products: await Product.countDocuments(),
    users: await User.countDocuments(), orders: await Order.countDocuments(),
    reviews: await Review.countDocuments(), enquiries: await Enquiry.countDocuments(),
  };
  console.log('Done:', counts);
  console.log('Test customers: customer@test.local / anita@test.local  (password: Test@1234)');
  await mongoose.disconnect();
};

run().catch((err) => { console.error(err); process.exit(1); });
