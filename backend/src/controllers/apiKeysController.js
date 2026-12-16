import { nanoid } from "nanoid";
import User from "../models/User.js";
import argon2 from "argon2";
import Apikeys from "../models/Apikeys.js";

export const generateApiKey = async (req, res) => {
  try {
    if (!req.user) {
      return res
        .status(401)
        .send({ success: false, message: "Unauthorized User" });
    }

    const trimmedName = req.body.name?.trim();

    if (!trimmedName) {
      return res.status(400).json({
        success: false,
        message: "Name is required to generate an API key",
      });
    }

    const user = await User.findById(req.user);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "Invalid User",
      });
    }

    const exists = await Apikeys.exists({
      user: req.user,
      name: trimmedName,
    });

    if (exists) {
      return res.status(400).json({
        success: false,
        message: "This API key name already exists.",
      });
    }

    let apiKey = "Emiurl" + nanoid(20);

    const hashedApiKey = await argon2.hash(apiKey);

    const api = await Apikeys.create({
      name: trimmedName,
      key: hashedApiKey,
      user: req.user,
    });

    return res.status(201).json({
      success: true,
      message: "API Key generated successfully!",
      apiKey: {
        _id: api._id,
        name: api.name,
        createdAt: api.createdAt,
        key: api._id.toString() + apiKey,
      },
    });
  } catch (error) {
    console.log(error);
    res.status(500).send({
      success: false,
      message: "Internal Server Error",
    });
  }
};

export const deleteApiKey = async (req, res) => {
  try {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized User",
      });
    }

    const { id } = req.params;

    const deleted = await Apikeys.findOneAndDelete({
      _id: id,
      user: req.user,
    });

    if (!deleted) {
      return res.status(404).json({
        success: false,
        message: "API Key not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "API Key deleted successfully",
    });
  } catch (error) {
    console.log(error);

    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
};

export const getApiKeys = async (req, res) => {
  try {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized User",
      });
    }

    const apiKeys = await Apikeys.find({
      user: req.user,
    })
      .select("-key -user")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      apiKeys,
    });
  } catch (error) {
    console.log(error);

    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
};
