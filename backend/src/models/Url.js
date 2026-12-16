import mongoose, { Mongoose } from "mongoose";

const UrlSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
    },
    originalUrl: {
      type: String,
      required: true,
    },
    shortCode: {
      type: String,
      required: true,
      unique: true,
    },
    shortUrl: {
      type: String,
      required: true,
      unique: true,
    },
    clicks: {
      type: Number,
      default: 0,
    },
    isProtected: {
      type: Boolean,
      default: false,
    },
    isCustom:{
      type:Boolean,
      default:false
    },
    password: {
      type: String,
      dafault: null,
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
  },
  {
    timestamps: true,
  },
);

export default mongoose.model("Url", UrlSchema);
