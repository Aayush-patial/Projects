require('dotenv').config();

const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const Product = require('./models/Product');
const User = require('./models/User');
const SellerProfile = require('./models/SellerProfile');

const products = [
  { name: 'Wireless Headphones Pro', price: 2999, category: 'Electronics', brand: 'SoundMax', stock: 25, featured: true, emoji: '🎧', image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=1200&q=85', description: 'Comfortable wireless headphones with deep bass and up to 30 hours of battery life.', specifications: { connectivity: 'Bluetooth 5.3', battery: '30 hours', color: 'Black' } },
  { name: 'Gaming Mouse RGB', price: 1499, category: 'Electronics', brand: 'Logitech', stock: 40, featured: true, emoji: '🖱️', image: 'https://images.unsplash.com/photo-1616296425622-4560a2ad83de?auto=format&fit=crop&w=1200&q=85', description: 'High precision gaming mouse with adjustable DPI and RGB lighting.', specifications: { dpi: '12800 DPI', buttons: '7', connection: 'USB' } },
  { name: 'Mechanical Keyboard', price: 3499, category: 'Electronics', brand: 'KeyPro', stock: 18, emoji: '⌨️', image: 'https://images.unsplash.com/photo-1660680380969-d9727d4544f2?auto=format&fit=crop&w=1200&q=85', description: 'Compact mechanical keyboard with tactile switches and white backlight.', specifications: { layout: 'TKL', switches: 'Mechanical', backlight: 'LED' } },
  { name: 'Smart Watch Series X', price: 4999, category: 'Electronics', brand: 'SmartFit', stock: 15, featured: true, emoji: '⌚', image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=1200&q=85', description: 'Fitness smartwatch with heart rate monitoring, sleep tracking and notifications.', specifications: { display: 'AMOLED', battery: '7 days', waterproof: 'IP68' } },
  { name: 'Portable Bluetooth Speaker', price: 1999, category: 'Electronics', brand: 'BoomBox', stock: 30, emoji: '🔊', image: 'https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?auto=format&fit=crop&w=1200&q=85', description: 'Portable speaker with rich sound, strong bass and all-day battery.', specifications: { battery: '12 hours', connectivity: 'Bluetooth 5.0', waterproof: 'IPX5' } },
  { name: 'USB-C Fast Charger 65W', price: 1299, category: 'Electronics', brand: 'ChargePro', stock: 50, emoji: '🔌', image: 'https://images.unsplash.com/photo-1583863788434-e58a36330cf0?auto=format&fit=crop&w=1200&q=85', description: 'Compact 65W fast charger suitable for phones, tablets and laptops.', specifications: { output: '65W', ports: 'USB-C + USB-A' } },
  { name: 'Running Shoes', price: 2799, category: 'Fashion', brand: 'RunFlex', stock: 35, featured: true, emoji: '👟', image: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=1200&q=85', description: 'Lightweight everyday running shoes with breathable mesh upper.', specifications: { material: 'Mesh', sole: 'Foam', use: 'Running' } },
  { name: 'Classic Denim Jacket', price: 2499, category: 'Fashion', brand: 'UrbanWear', stock: 22, emoji: '🧥', image: 'https://images.unsplash.com/photo-1548883354-7622d03aca27?auto=format&fit=crop&w=1200&q=85', description: 'Classic fit denim jacket for casual everyday styling.', specifications: { material: 'Denim', fit: 'Regular' } },
  { name: 'Leather Backpack', price: 1899, category: 'Fashion', brand: 'CarryOn', stock: 20, emoji: '🎒', image: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=1200&q=85', description: 'Spacious backpack with laptop compartment and multiple organizer pockets.', specifications: { capacity: '22L', laptop: '15.6 inch' } },
  { name: 'Sunglasses UV Protection', price: 999, category: 'Fashion', brand: 'SunStyle', stock: 45, emoji: '🕶️', image: 'https://images.unsplash.com/photo-1511499767150-a48a237f0083?auto=format&fit=crop&w=1200&q=85', description: 'Stylish sunglasses with UV400 protection and lightweight frame.', specifications: { protection: 'UV400', frame: 'Polycarbonate' } },
  { name: 'Ergonomic Office Chair', price: 8999, category: 'Home & Living', brand: 'ComfortSeat', stock: 8, featured: true, emoji: '🪑', image: 'https://images.unsplash.com/photo-1505843490701-5e6e5caa1d4f?auto=format&fit=crop&w=1200&q=85', description: 'Adjustable ergonomic chair with lumbar support for long working hours.', specifications: { material: 'Mesh', adjustment: 'Height + Recline' } },
  { name: 'Minimal Table Lamp', price: 1299, category: 'Home & Living', brand: 'GlowHome', stock: 28, emoji: '💡', image: 'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=1200&q=85', description: 'Modern LED table lamp with warm light and touch controls.', specifications: { power: 'LED', control: 'Touch' } },
  { name: 'Ceramic Coffee Mug Set', price: 799, category: 'Home & Living', brand: 'HomeCraft', stock: 40, emoji: '☕', image: 'https://images.unsplash.com/photo-1514228742587-6b1558fcca3d?auto=format&fit=crop&w=1200&q=85', description: 'Set of four premium ceramic mugs for tea and coffee.', specifications: { pieces: '4', material: 'Ceramic' } },
  { name: 'Stainless Steel Water Bottle', price: 699, category: 'Home & Living', brand: 'HydroGo', stock: 60, emoji: '🥤', image: 'https://images.unsplash.com/photo-1602143407151-7111542de6e8?auto=format&fit=crop&w=1200&q=85', description: 'Insulated steel bottle that keeps drinks hot or cold for hours.', specifications: { capacity: '750ml', material: 'Stainless Steel' } },
  { name: 'Clean Code', price: 799, category: 'Books', brand: 'Prentice Hall', stock: 25, featured: true, emoji: '📘', image: 'https://images.unsplash.com/photo-1543002588-bfa74002ed7e?auto=format&fit=crop&w=1200&q=85', description: 'A practical programming book focused on writing clean and maintainable code.', specifications: { language: 'English', format: 'Paperback' } },
  { name: 'JavaScript: The Definitive Guide', price: 999, category: 'Books', brand: 'O Reilly', stock: 18, emoji: '📕', image: 'https://images.unsplash.com/photo-1532012197267-da84d127e765?auto=format&fit=crop&w=1200&q=85', description: 'Comprehensive guide for learning modern JavaScript development.', specifications: { language: 'English', format: 'Paperback' } },
  { name: 'Yoga Mat Premium', price: 1199, category: 'Sports', brand: 'FitLife', stock: 35, emoji: '🧘', image: 'https://images.unsplash.com/photo-1601925260368-ae2f83cf8b7f?auto=format&fit=crop&w=1200&q=85', description: 'Non-slip exercise mat suitable for yoga, stretching and home workouts.', specifications: { thickness: '6mm', material: 'TPE' } },
  { name: 'Football Training Ball', price: 1499, category: 'Sports', brand: 'SportX', stock: 24, emoji: '⚽', image: 'https://images.unsplash.com/photo-1553778263-73a83bab9b0c?auto=format&fit=crop&w=1200&q=85', description: 'Durable training football designed for regular practice and matches.', specifications: { size: '5', material: 'PU' } },
  { name: 'Cricket Bat Kashmir Willow', price: 3499, category: 'Sports', brand: 'PowerHit', stock: 12, emoji: '🏏', image: 'https://images.unsplash.com/photo-1758791184255-411236a49346?auto=format&fit=crop&w=1200&q=85', description: 'Balanced Kashmir willow cricket bat for club and practice matches.', specifications: { wood: 'Kashmir Willow', grip: 'Rubber' } },
  { name: 'Face Wash Gentle Cleanser', price: 499, category: 'Beauty', brand: 'PureSkin', stock: 50, emoji: '🧴', image: 'https://images.unsplash.com/photo-1556228578-8c89e6adf883?auto=format&fit=crop&w=1200&q=85', description: 'Gentle daily cleanser suitable for normal and combination skin.', specifications: { size: '150ml', skinType: 'All skin types' } },
  { name: 'Coffee Maker Compact', price: 3999, category: 'Appliances', brand: 'BrewMaster', stock: 10, emoji: '☕', image: 'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=1200&q=85', description: 'Compact coffee maker for quick and convenient home brewing.', specifications: { capacity: '1.2L', power: '800W' } },
  { name: 'Air Fryer Digital 4L', price: 5999, category: 'Appliances', brand: 'KitchenPro', stock: 9, featured: true, emoji: '🍟', image: 'https://images.unsplash.com/photo-1585515656973-ff7f9f1e90e7?auto=format&fit=crop&w=1200&q=85', description: 'Digital air fryer with preset cooking modes and temperature control.', specifications: { capacity: '4L', power: '1400W' } },
  { name: 'Wireless Phone Charger', price: 1099, category: 'Electronics', brand: 'ChargePro', stock: 42, emoji: '📱', image: 'https://images.unsplash.com/photo-1587033411391-5d9e51cce126?auto=format&fit=crop&w=1200&q=85', description: 'Fast wireless charging pad compatible with Qi-enabled smartphones.', specifications: { output: '15W', standard: 'Qi' } },
  { name: 'Laptop Stand Aluminium', price: 1599, category: 'Electronics', brand: 'DeskMate', stock: 26, emoji: '💻', image: 'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?auto=format&fit=crop&w=1200&q=85', description: 'Adjustable aluminium laptop stand for better posture and desk organization.', specifications: { material: 'Aluminium', compatibility: '11-17 inch' } }
];

async function seed() {
  try {
    if (!process.env.MONGO_URI) throw new Error('MONGO_URI is missing in backend/.env');

    await mongoose.connect(process.env.MONGO_URI);
    console.log('MongoDB Connected');

    // Create or reuse the default admin account for project demonstration.
    let admin = await User.findOne({ email: 'admin@smartcart.com' }).select('+password');
    if (!admin) {
      admin = await User.create({
        name: 'SmartCart Admin',
        email: 'admin@smartcart.com',
        password: await bcrypt.hash('Admin@123', 12),
        role: 'admin',
        isVerified: true
      });
      console.log('Default admin created: admin@smartcart.com');
    } else {
      // Keep the demo admin credentials deterministic when seed.js is rerun.
      admin.name = 'SmartCart Admin';
      admin.role = 'admin';
      admin.isVerified = true;
      admin.isActive = true;
      admin.password = await bcrypt.hash('Admin@123', 12);
      await admin.save();
      console.log('Existing admin account refreshed: admin@smartcart.com / Admin@123');
    }

    // Create or reuse the default seller account used by seeded products.
    let seller = await User.findOne({ email: 'seller@smartcart.com' }).select('+password');
    if (!seller) {
      seller = await User.create({
        name: 'SmartCart Official Seller',
        email: 'seller@smartcart.com',
        password: await bcrypt.hash('Seller@123', 12),
        role: 'seller',
        isVerified: true
      });
      console.log('Default seller created: seller@smartcart.com');
    } else {
      // Keep the demo seller credentials deterministic when seed.js is rerun.
      seller.name = 'SmartCart Official Seller';
      seller.role = 'seller';
      seller.isVerified = true;
      seller.isActive = true;
      seller.password = await bcrypt.hash('Seller@123', 12);
      await seller.save();
      console.log('Existing seller account refreshed: seller@smartcart.com / Seller@123');
    }

    // The seeded seller must be immediately usable from the demo login.
    // Create the profile if it is missing and approve it if an older seed left it pending.
    await SellerProfile.findOneAndUpdate(
      { user: seller._id },
      {
        $set: {
          storeName: 'SmartCart Official Store',
          description: 'Official SmartCart demo seller account.',
          status: 'approved'
        }
      },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );

    await Product.deleteMany({});
    console.log('Old products removed');

    const productsWithSeller = products.map((product) => ({ ...product, seller: seller._id }));
    await Product.insertMany(productsWithSeller);

    console.log(`${productsWithSeller.length} products seeded successfully.`);
    console.log('Categories:', [...new Set(products.map((p) => p.category))].join(', '));
    console.log('\nDemo accounts:');
    console.log('Admin  -> admin@smartcart.com / Admin@123');
    console.log('Seller -> seller@smartcart.com / Seller@123');
  } catch (error) {
    console.error('Seed Error:', error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

seed();
