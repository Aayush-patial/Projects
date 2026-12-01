const {getRecommendations}=require('../services/recommendationService');
exports.mine=async(req,res,next)=>{try{res.json({recommendations:await getRecommendations(req.user.userId)});}catch(e){next(e)}};
