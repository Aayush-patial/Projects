import mongoose from "mongoose";

export const db = async () =>{
    try{
        await mongoose.connect(process.env.MONGO_URL)
        console.log("Connected to database");
    }catch(err){
        process.exit(1)
        console.log(err.message);
    }
};