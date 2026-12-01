const mongoose = require('mongoose');
const User = require('../models/User');
const Product = require('../models/Product');
const Order = require('../models/Order');
const SellerProfile = require('../models/SellerProfile');
const ReturnRequest = require('../models/ReturnRequest');
const AdminAuditLog = require('../models/AdminAuditLog');
const Notification = require('../models/Notification');
const httpError = require('../utils/httpError');

async function audit(req, action, targetType, targetId = '', details = '') {
  await AdminAuditLog.create({ admin: req.user.userId, action, targetType, targetId: String(targetId), details });
}
function paging(query) {
  const limit = Math.min(Math.max(Number(query.limit) || 10, 1), 50);
  const page = Math.max(Number(query.page) || 1, 1);
  return { limit, page, skip: (page - 1) * limit };
}
function validId(id) { if (!mongoose.isValidObjectId(id)) throw httpError(400, 'Invalid ID.'); }

exports.dashboard = async (req,res,next) => { try {
  const [users,sellers,products,orders,revenue,activeProducts,lowStock,pendingReturns,pendingSellers,pendingOrders,newUsers] = await Promise.all([
    User.countDocuments(), User.countDocuments({role:'seller'}), Product.countDocuments(), Order.countDocuments(),
    Order.aggregate([{ $match:{orderStatus:'delivered',paymentStatus:{$in:['paid','pending']} } },{$group:{_id:null,total:{$sum:'$total'}}}]),
    Product.countDocuments({isActive:true}), Product.countDocuments({stock:{$lte:5}}), ReturnRequest.countDocuments({status:'requested'}),
    SellerProfile.countDocuments({status:'pending'}), Order.countDocuments({orderStatus:{$in:['processing','confirmed']}}),
    User.countDocuments({createdAt:{$gte:new Date(Date.now()-30*86400000)}})
  ]);
  res.json({summary:{users,sellers,products,orders,revenue:revenue[0]?.total||0,activeProducts,lowStock,pendingReturns,pendingSellers,pendingOrders,newUsers}});
} catch(e){next(e)} };

exports.users = async (req,res,next) => { try {
  const {search='',role='',status=''}=req.query; const {limit,page,skip}=paging(req.query); const filter={};
  if(search.trim()) filter.$or=[{name:{$regex:search.trim(),$options:'i'}},{email:{$regex:search.trim(),$options:'i'}}];
  if(['customer','seller','admin'].includes(role)) filter.role=role;
  if(status==='active') filter.isActive=true; if(status==='inactive') filter.isActive=false;
  const [items,total]=await Promise.all([User.find(filter).select('-password').sort({createdAt:-1}).skip(skip).limit(limit).lean(),User.countDocuments(filter)]);
  res.json({users:items,pagination:{page,limit,total,totalPages:Math.max(Math.ceil(total/limit),1)}});
} catch(e){next(e)} };

exports.updateUserStatus = async (req,res,next)=>{try{validId(req.params.id); if(String(req.params.id)===String(req.user.userId)) throw httpError(400,'You cannot deactivate your own admin account.'); const user=await User.findByIdAndUpdate(req.params.id,{isActive:req.body.isActive===true},{new:true}).select('-password'); if(!user)throw httpError(404,'User not found.'); await audit(req,user.isActive?'activate_user':'deactivate_user','User',user._id,`${user.email} account status changed`); res.json({message:'User status updated.',user});}catch(e){next(e)}};
exports.updateUserRole = async (req,res,next)=>{try{validId(req.params.id); if(String(req.params.id)===String(req.user.userId)) throw httpError(400,'You cannot change your own admin role.'); const role=req.body.role; if(!['customer','seller','admin'].includes(role))throw httpError(400,'Invalid role.'); const user=await User.findByIdAndUpdate(req.params.id,{role},{new:true}).select('-password'); if(!user)throw httpError(404,'User not found.');
  if(role==='seller') await SellerProfile.findOneAndUpdate(
    {user:user._id},
    { $setOnInsert:{user:user._id,storeName:`${user.name}'s Store`,description:'',status:'pending'} },
    {upsert:true,new:true}
  );
  if(role!=='seller') await SellerProfile.deleteOne({user:user._id});
  await audit(req,'change_user_role','User',user._id,`Role changed to ${role}`); res.json({message:'User role updated.',user});}catch(e){next(e)}};
exports.deleteUser = async(req,res,next)=>{try{validId(req.params.id); if(String(req.params.id)===String(req.user.userId))throw httpError(400,'You cannot delete your own admin account.'); const user=await User.findByIdAndDelete(req.params.id); if(!user)throw httpError(404,'User not found.'); await audit(req,'delete_user','User',user._id,user.email); res.json({message:'User deleted.'});}catch(e){next(e)}};

exports.sellers = async(req,res,next)=>{try{
  const {search='',status=''}=req.query; const {limit,page,skip}=paging(req.query);
  const match={role:'seller'}; if(search.trim())match.$or=[{name:{$regex:search.trim(),$options:'i'}},{email:{$regex:search.trim(),$options:'i'}}];
  // Apply the status filter (against the joined SellerProfile, defaulting
  // missing profiles to 'pending') BEFORE pagination, via aggregation.
  // Filtering in-memory after .skip().limit() — as this used to do —
  // returns short/empty pages and an incorrect total once a status
  // filter narrows the result set.
  const basePipeline=[
    {$match:match},
    {$project:{password:0}},
    {$lookup:{from:'sellerprofiles',localField:'_id',foreignField:'user',as:'profile'}},
    {$unwind:{path:'$profile',preserveNullAndEmptyArrays:true}},
    {$addFields:{profileStatus:{$ifNull:['$profile.status','pending']}}},
  ];
  if(['pending','approved','rejected'].includes(status)) basePipeline.push({$match:{profileStatus:status}});
  const [items,totalResult]=await Promise.all([
    SellerProfile.db.model('User').aggregate([...basePipeline,{$sort:{createdAt:-1}},{$skip:skip},{$limit:limit}]),
    SellerProfile.db.model('User').aggregate([...basePipeline,{$count:'total'}]),
  ]);
  const total=totalResult[0]?.total||0;
  res.json({sellers:items,pagination:{page,limit,total,totalPages:Math.max(Math.ceil(total/limit),1)}});
}catch(e){next(e)}};
exports.updateSellerStatus=async(req,res,next)=>{try{validId(req.params.id); const status=req.body.status; if(!['pending','approved','rejected'].includes(status))throw httpError(400,'Invalid seller status.'); let profile=await SellerProfile.findOneAndUpdate({user:req.params.id},{status},{new:true}); if(!profile) profile=await SellerProfile.create({user:req.params.id,storeName:'Seller Store',status}); const user=await User.findByIdAndUpdate(req.params.id,{isActive:status==='approved'},{new:true}).select('-password'); await audit(req,'update_seller_status','Seller',req.params.id,`Seller status changed to ${status}`); await Notification.create({user:req.params.id,title:`Seller application ${status}`,message:`Your seller application is now ${status}.`,type:'seller'}); res.json({message:'Seller status updated.',profile,user});}catch(e){next(e)}};

exports.products=async(req,res,next)=>{try{const {search='',category='',status=''}=req.query; const {limit,page,skip}=paging(req.query); const filter={}; if(search.trim())filter.$or=[{name:{$regex:search.trim(),$options:'i'}},{brand:{$regex:search.trim(),$options:'i'}},{category:{$regex:search.trim(),$options:'i'}}]; if(category.trim())filter.category=category.trim(); if(status==='active')filter.isActive=true; if(status==='inactive')filter.isActive=false; const [items,total]=await Promise.all([Product.find(filter).populate('seller','name email').sort({createdAt:-1}).skip(skip).limit(limit).lean(),Product.countDocuments(filter)]); res.json({products:items,pagination:{page,limit,total,totalPages:Math.max(Math.ceil(total/limit),1)}});}catch(e){next(e)}};
exports.updateProductStatus=async(req,res,next)=>{try{validId(req.params.id); const product=await Product.findByIdAndUpdate(req.params.id,{isActive:req.body.isActive===true},{new:true}).populate('seller','name email'); if(!product)throw httpError(404,'Product not found.'); await audit(req,product.isActive?'activate_product':'deactivate_product','Product',product._id,product.name); res.json({message:'Product status updated.',product});}catch(e){next(e)}};
exports.updateProductFeatured=async(req,res,next)=>{try{validId(req.params.id); const product=await Product.findByIdAndUpdate(req.params.id,{featured:req.body.featured===true},{new:true}); if(!product)throw httpError(404,'Product not found.'); await audit(req,product.featured?'feature_product':'unfeature_product','Product',product._id,product.name); res.json({message:'Featured status updated.',product});}catch(e){next(e)}};
exports.deleteProduct=async(req,res,next)=>{try{validId(req.params.id); const product=await Product.findByIdAndDelete(req.params.id); if(!product)throw httpError(404,'Product not found.'); await audit(req,'delete_product','Product',product._id,product.name); res.json({message:'Product deleted.'});}catch(e){next(e)}};

exports.orders=async(req,res,next)=>{try{const {search='',status='',paymentStatus=''}=req.query; const {limit,page,skip}=paging(req.query); const filter={}; if(status)filter.orderStatus=status; if(paymentStatus)filter.paymentStatus=paymentStatus; const orders=await Order.find(filter).populate('user','name email phone').sort({createdAt:-1}).skip(skip).limit(limit).lean(); const filtered=search.trim()?orders.filter(o=>String(o._id).toLowerCase().includes(search.toLowerCase())||o.user?.name?.toLowerCase().includes(search.toLowerCase())||o.user?.email?.toLowerCase().includes(search.toLowerCase())):orders; const total=await Order.countDocuments(filter); res.json({orders:filtered,pagination:{page,limit,total,totalPages:Math.max(Math.ceil(total/limit),1)}});}catch(e){next(e)}};
exports.updateOrderStatus=async(req,res,next)=>{try{validId(req.params.id); const allowed=['processing','confirmed','packed','shipped','out_for_delivery','delivered','cancelled']; const status=req.body.status; if(!allowed.includes(status))throw httpError(400,'Invalid order status.'); const order=await Order.findById(req.params.id); if(!order)throw httpError(404,'Order not found.'); order.orderStatus=status; order.statusHistory.push({status,note:`Status updated by administrator.`}); await order.save(); await Notification.create({user:order.user,title:'Order status updated',message:`Your order #${String(order._id).slice(-8)} is now ${status.replaceAll('_',' ')}.`,type:'order',link:`#/orders/${order._id}/track`}); await audit(req,'update_order_status','Order',order._id,status); res.json({message:'Order status updated.',order});}catch(e){next(e)}};

exports.returns=async(req,res,next)=>{try{const {status=''}=req.query; const {limit,page,skip}=paging(req.query); const filter=status?{status}:{}; const [items,total]=await Promise.all([ReturnRequest.find(filter).populate('user','name email').populate('order').sort({createdAt:-1}).skip(skip).limit(limit).lean(),ReturnRequest.countDocuments(filter)]); res.json({returns:items,pagination:{page,limit,total,totalPages:Math.max(Math.ceil(total/limit),1)}});}catch(e){next(e)}};
exports.updateReturn=async(req,res,next)=>{try{validId(req.params.id); const allowed=['requested','approved','rejected','picked_up','received','refunded']; if(!allowed.includes(req.body.status))throw httpError(400,'Invalid return status.'); const r=await ReturnRequest.findByIdAndUpdate(req.params.id,{status:req.body.status,adminNote:req.body.adminNote||''},{new:true}); if(!r)throw httpError(404,'Return request not found.'); await Notification.create({user:r.user,title:'Return request updated',message:`Your return request is now ${req.body.status}.`,type:'return'}); await audit(req,'update_return_status','ReturnRequest',r._id,req.body.status); res.json({message:'Return status updated.',request:r});}catch(e){next(e)}};

exports.analytics=async(req,res,next)=>{try{const since=new Date(); since.setMonth(since.getMonth()-5); since.setDate(1); const [sales,ordersByStatus,topProducts,categorySales]=await Promise.all([
 Order.aggregate([{$match:{createdAt:{$gte:since},orderStatus:'delivered'}},{$group:{_id:{$dateToString:{format:'%Y-%m',date:'$createdAt'}},revenue:{$sum:'$total'},orders:{$sum:1}}},{$sort:{_id:1}}]),
 Order.aggregate([{$group:{_id:'$orderStatus',count:{$sum:1}}},{$sort:{count:-1}}]),
 Order.aggregate([{$match:{orderStatus:'delivered'}},{$unwind:'$items'},{$group:{_id:'$items.product',name:{$first:'$items.name'},salesCount:{$sum:'$items.quantity'},revenue:{$sum:{$multiply:['$items.price','$items.quantity']}}}},{$sort:{salesCount:-1}},{$limit:5}]),
 Order.aggregate([{$match:{orderStatus:'delivered'}},{$unwind:'$items'},{$lookup:{from:'products',localField:'items.product',foreignField:'_id',as:'product'}},{$unwind:'$product'},{$group:{_id:'$product.category',products:{$addToSet:'$items.product'},sales:{$sum:'$items.quantity'}}},{$project:{_id:1,products:{$size:'$products'},sales:1}},{$sort:{sales:-1}},{$limit:6}])
 ]); res.json({monthlySales:sales,ordersByStatus,topProducts,categorySales});}catch(e){next(e)}};
exports.auditLogs=async(req,res,next)=>{try{const {limit,page,skip}=paging({...req.query,limit:20}); const [logs,total]=await Promise.all([AdminAuditLog.find().populate('admin','name email').sort({createdAt:-1}).skip(skip).limit(limit).lean(),AdminAuditLog.countDocuments()]); res.json({logs,pagination:{page,limit,total,totalPages:Math.max(Math.ceil(total/limit),1)}});}catch(e){next(e)}};
