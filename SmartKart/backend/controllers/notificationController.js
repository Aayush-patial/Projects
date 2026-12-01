const Notification=require('../models/Notification');
exports.mine=async(req,res,next)=>{try{res.json({notifications:await Notification.find({user:req.user.userId}).sort('-createdAt').limit(50)})}catch(e){next(e)}};
exports.read=async(req,res,next)=>{try{const n=await Notification.findOneAndUpdate({_id:req.params.id,user:req.user.userId},{isRead:true},{new:true});res.json({notification:n})}catch(e){next(e)}};
