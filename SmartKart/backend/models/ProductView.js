const mongoose=require('mongoose');
module.exports=mongoose.model('ProductView',new mongoose.Schema({user:{type:mongoose.Schema.Types.ObjectId,ref:'User'},product:{type:mongoose.Schema.Types.ObjectId,ref:'Product',required:true},category:String},{timestamps:true}));
