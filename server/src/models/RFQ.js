import mongoose from "mongoose";
const schema = new mongoose.Schema({product:{type:mongoose.Schema.Types.ObjectId,ref:"Product",required:true},buyerName:{type:String,required:true,trim:true,maxlength:100},quantity:{type:Number,required:true,min:1},deliveryCity:{type:String,required:true,trim:true,maxlength:80},notes:{type:String,trim:true,maxlength:255,default:""}},{timestamps:true});
export default mongoose.model("RFQ",schema);
