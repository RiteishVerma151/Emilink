import mongoose from "mongoose";

const ApikeysSchema = mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true,
  },
  key: {
    type: String,
    required: true,
    select: false,
  },
  user:{
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

ApikeysSchema.index(
  { user: 1, name: 1 },
  { unique: true }
);

const Apikeys = mongoose.model("Apikey",ApikeysSchema);
export default Apikeys
