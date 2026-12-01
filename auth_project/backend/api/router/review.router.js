import express from "express";
import {Review}from "../model/review.schema.js"

const router = express.Router();
//Get all reviews for product:
router.get ("/:productId",async (req,res) =>{
    try{
        const reviews = await Review.find({productId: req.params.productId}).sort({date:-1});
        res.json(reviews);
    }catch(err){
        res.status(500).json({message: "cannot fetch reviews"});
    }
});


//Post a new review :

router.post("/:productId",async(req,res) =>{
    try{
        const {name ,rating,comment} = req.body;
        if(!name ||!rating || !comment) {
            return res.status(400).json({message: "All fields required"});
        }
        const newReview = new Review({
            productId : req.params.productId,
            name,
            rating,
            comment
        });
        const savedReview = await newReview.save();
        res.status(201).json(savedReview);
    }catch(err){
        res.status(500).json({message:"Cannot fetch review"});
    }
})

export default router;