import mongoose from "mongoose";

const AnalyticsSchema = mongoose.Schema({
  url: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Url",
    required: true,
  },

  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },

  ipAddress: {
    type: String,
    default: null,
  },

  country: {
    type: String,
    default: "Unknown",
  },

  city: {
    type: String,
    default: "Unknown",
  },

  region: {
    type: String,
    default: "Unknown",
  },

  device: {
    type: String,
    enum: ["Desktop", "Mobile", "Tablet", "Bot", "Unknown"],
    default: "Unknown",
  },

  browser: {
    type: String,
    default: "Unknown",
  },

   operatingSystem: {
      type: String,
      default: "Unknown",
    },

  referrer: {
    type: String,
    default: "Direct",
  },

  clickedAt: {
    type: Date,
    default: Date.now,
  },
});


export default mongoose.model("Analytics",AnalyticsSchema)