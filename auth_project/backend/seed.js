// seed.js
// Ye script MongoDB Atlas mein ek saath bahut saare furniture products daal dega.
// Run karne ka tareeka (backend folder ke andar terminal mein):
//   node seed.js

import mongoose from "mongoose";
import dotenv from "dotenv";
import { Product } from "./api/model/product.schema.js";

dotenv.config();

// ⚠️ Apna MongoDB Atlas connection string yahan daalo,
// ya .env file se already MONGO_URI aa raha hai to neeche wali line waisi hi rehne do.
const MONGO_URI = process.env.MONGO_URL;

const items = [
  {
    title: "Modern Wooden bed",
    price: 12999,
    image:
      "https://images.unsplash.com/photo-1615874959474-d609969a20ed?w=800&q=80",
  },
  {
    title: "Velvet Accent Chair",
    price: 8499,
    image:
      "https://images.unsplash.com/photo-1567538096630-e0c55bd6374c?w=800&q=80",
  },
  {
    title: "Minimalist Sofa Set",
    price: 24999,
    image:
      "https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=800&q=80",
  },
  {
    title: "Artificial garden tree",
    price: 6999,
    image:
      "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=800&q=80",
  },
  {
    title: "Beautiful curved chair",
    price: 9999,
    image:
      "https://images.unsplash.com/photo-1592078615290-033ee584e267?w=800&q=80",
  },
  {
    title: "Classic Wingback Armchair",
    price: 11499,
    image:
      "https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=800&q=80",
  },
  {
    title: "Scandinavian Bed Frame",
    price: 18999,
    image:
      "https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?w=800&q=80",
  },
  {
    title: "Industrial Bar Stool",
    price: 3499,
    image:
      "https://images.unsplash.com/photo-1519947486511-46149fa0a254?w=800&q=80",
  },
  {
    title: "Elegant Study Desk",
    price: 7999,
    image:
      "https://images.unsplash.com/photo-1518455027359-f3f8164ba6bd?w=800&q=80",
  },
  {
    title: "Handwoven Jute Rug",
    price: 2999,
    image:
      "https://images.unsplash.com/photo-1600166898405-da9535204843?w=800&q=80",
  },
  {
    title: "Comfortable chair and table set",
    price: 4499,
    image:
      "https://images.unsplash.com/photo-1618221469555-7f3ad97540d6?w=800&q=80",
  },
  {
    title: "Beautiful cotton bedsheet",
    price: 13999,
    image:
      "https://images.unsplash.com/photo-1586105251261-72a756497a11?w=800&q=80",
  },
  {
    title: "Comfortable sofa and pillows",
    price: 15999,
    image:
      "https://images.unsplash.com/photo-1550254478-ead40cc54513?w=800&q=80",
  },
  {
    title: "Boho Floor Lamp",
    price: 3999,
    image:
      "https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=800&q=80",
  },
  {
    title: "Compact Bedside Table",
    price: 2499,
    image:
      "https://images.unsplash.com/photo-1595428774223-ef52624120d2?w=800&q=80",
  },
  {
    title: "Outdoor Rattan Chair Set",
    price: 16999,
    image:
      "https://images.unsplash.com/photo-1600607687644-c7171b42498f?w=800&q=80",
  },
  {
    title: "Glass Top Dining Table",
    price: 21999,
    image:
      "https://images.unsplash.com/photo-1533090161767-e6ffed986c88?w=800&q=80",
  },
  {
    title: "Cushioned Ottoman Stool",
    price: 2999,
    image:
      "https://images.unsplash.com/photo-1567016432779-094069958ea5?w=800&q=80",
  },
  {
    title: "Wall-Mounted Wooden Shelf",
    price: 1999,
    image:
      "https://images.unsplash.com/photo-1583847268964-b28dc8f51f92?w=800&q=80",
  },
  {
    title: "King Size Storage Bed",
    price: 27999,
    image:
      "https://images.unsplash.com/photo-1615529182904-14819c35db37?w=800&q=80",
  },
];

const seedDB = async () => {
  try {
    await mongoose.connect(MONGO_URI);
    console.log("Connected to database");

    // Purana data hatana ho to neeche wali line uncomment kar do
    await Product.deleteMany({});

    const inserted = await Product.insertMany(items);
    console.log(`${inserted.length} products added successfully`);

    process.exit(0);
  } catch (err) {
    console.error("Seeding error:", err.message);
    process.exit(1);
  }
};

seedDB();