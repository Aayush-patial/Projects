const Product = require('../models/Product');
const SellerProfile = require('../models/SellerProfile');
const Order = require('../models/Order');
const httpError = require('../utils/httpError');

async function createSellerProfile(req,res){
  const { storeName, description, logo } = req.body;
  if(!storeName) throw httpError(400,'Store name is required.');
  const existing = await SellerProfile.findOne({user:req.user.userId});
  if(existing) throw httpError(409,'Seller profile already exists.');
  const profile = await SellerProfile.create({user:req.user.userId,storeName,description,logo});
  res.status(201).json({message:'Seller profile created. Waiting for approval.',profile});
}

async function updateSellerProfile(req,res){
  const profile = await SellerProfile.findOne({user:req.user.userId});
  if(!profile) throw httpError(404,'Seller profile not found.');
  const { storeName, description, logo } = req.body;
  if(storeName !== undefined) {
    if(!String(storeName).trim()) throw httpError(400,'Store name is required.');
    profile.storeName = String(storeName).trim();
  }
  if(description !== undefined) profile.description = String(description).trim();
  if(logo !== undefined) profile.logo = String(logo).trim();
  await profile.save();
  res.json({message:'Store settings updated successfully.',profile});
}

async function getSellerDashboard(req,res){
  const products = await Product.find({seller:req.user.userId}).lean();
  const profile = await SellerProfile.findOne({user:req.user.userId}).lean();
  const ids = products.map(p=>p._id);
  const orders = ids.length ? await Order.find({'items.product':{$in:ids}}).sort({createdAt:-1}).lean() : [];
  const productMap = new Map(products.map(p=>[String(p._id),p]));
  const sellerItems = orders.flatMap(order => order.items.filter(item => productMap.has(String(item.product))).map(item => ({...item, order})));
  const validOrders = orders.filter(order => order.items.some(item => productMap.has(String(item.product))));
  const completedRevenue = sellerItems.filter(x=>x.order.orderStatus !== 'cancelled').reduce((n,x)=>n + x.price*x.quantity,0);
  const stats = {
    totalProducts:products.length,
    activeProducts:products.filter(p=>p.isActive!==false).length,
    lowStock:products.filter(p=>p.stock<=5).length,
    totalViews:products.reduce((n,p)=>n+(p.views||0),0),
    totalSales:sellerItems.filter(x=>x.order.orderStatus !== 'cancelled').reduce((n,x)=>n+x.quantity,0),
    totalOrders:validOrders.filter(o=>o.orderStatus !== 'cancelled').length,
    revenue:completedRevenue,
  };
  res.json({stats,products,profile});
}

async function listSellerProducts(req,res){ res.json(await Product.find({seller:req.user.userId}).sort({createdAt:-1}).lean()); }

async function listSellerOrders(req,res){
  const products = await Product.find({seller:req.user.userId}).select('_id name image price').lean();
  const productMap = new Map(products.map(p=>[String(p._id),p]));
  const orders = await Order.find({'items.product':{$in:products.map(p=>p._id)}}).populate('user','name email').sort({createdAt:-1}).lean();
  const result = orders.map(order=>{
    const items = order.items.filter(item=>productMap.has(String(item.product))).map(item=>({...item, product:productMap.get(String(item.product))}));
    const amount = items.reduce((n,item)=>n+item.price*item.quantity,0);
    return {...order, items, sellerSubtotal:amount, sellerOrderTotal:amount};
  }).filter(o=>o.items.length);
  res.json({orders:result});
}

module.exports={createSellerProfile,updateSellerProfile,getSellerDashboard,listSellerProducts,listSellerOrders};
