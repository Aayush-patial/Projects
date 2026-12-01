import express from "express";
import {getAllProducts , addProduct,getProductById, updateProduct, deleteProduct} from "../controller/product.controller.js";
import { requireAdmin } from "../middleware/requireAdmin.js";
import { Product } from "../model/product.schema.js";

const productRouter = express.Router();

productRouter.get("/getallproducts",getAllProducts);
productRouter.post("/addproducts", requireAdmin, addProduct);
productRouter.put("/updateproduct/:id", requireAdmin, updateProduct);
productRouter.delete("/deleteproduct/:id", requireAdmin, deleteProduct);
productRouter.get("/:id",getProductById);;
productRouter.get("/products", async (req,res) =>{
    const search = req.query.search;
    const products = await Product.find({
        name: {$regex: search, $options: "i"}
    })
    res.json(products);
});

export default productRouter;