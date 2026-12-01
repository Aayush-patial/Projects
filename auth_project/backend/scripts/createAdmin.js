// Run once from your backend folder:  node scripts/createAdmin.js

import dotenv from "dotenv";
import mongoose from "mongoose";
import bcrypt from "bcrypt";
import Admin from "../api/model/admin.Schema.js";

dotenv.config();

const EMAIL = "admin123@gmail.com";             
const PASSWORD = "8988203462";  

async function run() {
  await mongoose.connect(process.env.MONGO_URL);

  const existing = await Admin.findOne({ email: EMAIL });
  if (existing) {
    console.log(`Admin "${EMAIL}" already exists.`);
    process.exit(0);
  }

  const hashed = await bcrypt.hash(PASSWORD, 10);
  await Admin.create({ email: EMAIL, password: hashed });

  console.log(`Admin "${EMAIL}" created.`);
  process.exit(0);
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});