
import mongoose from "mongoose";

const UserSchema = new mongoose.Schema(
  {
    username: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      minlength: 3,
    },

    email: {
      type: String,
      required: true,
      unique: true,
    },

    password: {
      type: String,
      required: false,
      default: null,
      select: false,
    },

    googleId: {
      type: String,
      unique: true,
      sparse: true,
    },

    subscription: {
      plan: {
        type: String,
        enum: ["BASIC", "STANDARD", "PREMIUM"],
        default: "BASIC",
      },

      startDate: {
        type: Date,
      },

      endDate: {
        type: Date,
      },
    },

    usage: {
      urlsCreated: {
        type: Number,
        default: 0,
      },

      protectedUrlsCreated: {
        type: Number,
        default: 0,
      },

      customShortUrlsCreated: {
        type: Number,
        default: 0,
      },

      apiRequests: {
        type: Number,
        default: 0,
      },

      lastResetAt: {
        type: Date,
        default: Date.now,
      },
    },

    referralCode: {
      type: String,
      required: true,
    },

    referralPoints: {
      type: Number,
      default: 0,
    },

    refreshToken: {
      type: String,
      default: null,
    },

    isEmailVerified: {
      type: Boolean,
      default: false,
    },

    referredBy: {
      type: String,
      default: null,
    },
  },
  { timestamps: true },
);

const User = mongoose.model("User", UserSchema);

export default User;