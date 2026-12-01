import express from "express";
import {
    getCart,
    addToCart,
    updateCartItem,
    removeFromCart,
}from "../controller/cart.controller.js";
import {requireUser} from "../middleware/requireUser.js";

const router = express.Router();

router.get("/",requireUser,getCart);
router.post("/add",requireUser,addToCart);
router.put("/update/:productId",requireUser,updateCartItem);
router.delete("/remove/:productId",requireUser,removeFromCart);

export default router;