import mongoose from "mongoose";

const reviews = new mongoose.Schema({
    productId : {
        type : mongoose.Schema.Types.ObjectId, required:true,
        ref: "Product",
        required: true,
    },
    name: {type: String , required :true},
    rating: {type: Number, required: true, min: 1, max : 5},
    comment: {type: String , required :true},
    date :{type: Date, default: Date.now},
})

export const Review = mongoose.model("Reviews", reviews);