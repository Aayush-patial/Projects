import express from "express";
import dotenv from "dotenv";
import authRouter from "./api/router/auth.router.js"
import cors from "cors";
import multer from "multer";
import productRouter from "./api/router/product.router.js";
import reviewRouter from "./api/router/review.router.js";
import adminRouter from "./api/router/admin.router.js";
import cartRouter from "./api/router/cart.router.js";

const app = express();

dotenv.config();

//middlewares:
app.use(cors());
app.use(express.json());


const CLOUD_NAME = "djpvbp8tp"
const UPLOAD_PRESET = "eakyiomg"

const storage = multer.memoryStorage();
export const upload = multer({storage});

app.post("/upload", upload.single("image"), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: "No file uploaded" });
    }

    const formData = new FormData();
    formData.append("file", new Blob([req.file.buffer]));
    formData.append("upload_preset", UPLOAD_PRESET);

    const response = await fetch(
      `https://api.cloudinary.com/v1_1/${CLOUD_NAME}/image/upload`,
      { method: "POST", body: formData }
    );

    console.log("Status:", response.status);
    const rawText = await response.text();
    console.log("Raw response:", rawText);

    let data;
    try {
      data = JSON.parse(rawText);
    } catch {
      return res.status(500).json({ error: "Non-JSON response from Cloudinary", raw: rawText });
    }

    if (data.error) {
      return res.status(400).json({ error: data.error.message });
    }

    res.json({ imageUrl: data.secure_url });
  } catch (err) {
    console.error("Upload error:", err.message);
    res.status(500).json({ error: err.message });
  }
});

app.use("/api/auth",authRouter);
app.use("/api/products",productRouter);
app.use("/api/reviews",reviewRouter);
app.use("/api/admin/auth", adminRouter);
app.use("/api/cart", cartRouter);

export default app;