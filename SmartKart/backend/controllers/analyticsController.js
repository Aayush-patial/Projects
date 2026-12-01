const Product=require('../models/Product'); const Order=require('../models/Order');
exports.seller=async(req,res,next)=>{try{
  const products=await Product.find({seller:req.user.userId}).lean();
  const ids=products.map(p=>p._id); const productMap=new Map(products.map(p=>[String(p._id),p]));
  const orders=ids.length?await Order.find({'items.product':{$in:ids}}).sort({createdAt:1}).lean():[];
  const sellerItems=orders.flatMap(o=>o.items.filter(i=>productMap.has(String(i.product))).map(i=>({item:i,order:o})));
  const valid=sellerItems.filter(x=>x.order.orderStatus!=='cancelled');
  const revenue=valid.reduce((s,x)=>s+x.item.price*x.item.quantity,0);
  const sales=valid.reduce((s,x)=>s+x.item.quantity,0);
  const monthlyMap={};
  valid.forEach(({item,order})=>{const d=new Date(order.createdAt);const key=d.toLocaleString('en-US',{month:'short',year:'numeric'});monthlyMap[key]=(monthlyMap[key]||0)+item.price*item.quantity;});
  const topProducts=products.map(p=>({...p,sellerSales:sellerItems.filter(x=>String(x.item.product)===String(p._id)&&x.order.orderStatus!=='cancelled').reduce((n,x)=>n+x.item.quantity,0)})).sort((a,b)=>b.sellerSales-a.sellerSales).slice(0,5);
  res.json({summary:{totalProducts:products.length,totalOrders:new Set(valid.map(x=>String(x.order._id))).size,totalSales:sales,totalViews:products.reduce((s,p)=>s+(p.views||0),0),lowStock:products.filter(p=>p.stock<=5).length,revenue},topProducts,monthlySales:Object.entries(monthlyMap).map(([month,value])=>({month,value}))});
}catch(e){next(e)}};
exports.admin=async(req,res,next)=>{try{const [products,orders]=await Promise.all([Product.countDocuments(),Order.countDocuments()]);res.json({summary:{products,orders}})}catch(e){next(e)}};
