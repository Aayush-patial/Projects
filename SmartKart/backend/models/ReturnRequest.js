const mongoose=require('mongoose');
const itemSchema=new mongoose.Schema({product:{type:mongoose.Schema.Types.ObjectId,ref:'Product',required:true},quantity:{type:Number,min:1,default:1}},{_id:false});
const schema=new mongoose.Schema({
 order:{type:mongoose.Schema.Types.ObjectId,ref:'Order',required:true,index:true},
 user:{type:mongoose.Schema.Types.ObjectId,ref:'User',required:true,index:true},
 items:{type:[itemSchema],required:true},
 reason:{type:String,required:true,trim:true,maxlength:500},
 description:{type:String,trim:true,maxlength:2000,default:''},
 evidenceImages:[String],
 status:{type:String,enum:['requested','approved','rejected','picked_up','received','refunded'],default:'requested'},
 adminNote:{type:String,default:''},
 refundAmount:{type:Number,min:0,default:0}
},{timestamps:true});
module.exports=mongoose.model('ReturnRequest',schema);
