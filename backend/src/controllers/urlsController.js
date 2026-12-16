import { nanoid } from "nanoid";
import {
  createShortUrlSchema,
  updateShortUrlSchema,
} from "../validators/urlsValidator.js";
import Url from "../models/Url.js";
import argon2 from "argon2";
import User from "../models/User.js";

export const createShortUrl = async (req, res) => {
  try {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized",
      });
    }

    const userId = req.user;

    const user = await User.findById(userId).select("-password");

    console.log(user);

    const result = createShortUrlSchema.safeParse(req.body);

    if (!result.success) {
      return res.status(400).send({
        success: false,
        message: result.error.issues,
      });
    }

    const { shortCode, originalUrl, title, isProtected,isCustom, password } =
      result.data;

    if (title) {
      const titleExists = await Url.findOne({
        title,
        user: userId,
      });
      if (titleExists)
        return res.status(400).send({
          success: false,
          message: "You already assigned this title to another url",
        });
    }

    let hashedPassword;

    if (isProtected === true) {
      if (!password) {
        return res.status(400).send({
          success: false,
          message: "For Protected Url Password must be required",
        });
      }

      hashedPassword = await argon2.hash(password);
    }

    let finalShortCode;

    if(isCustom && !shortCode ){
      return res.status(400).send({
          success: false,
          message: "For Custom Url Custom ShortCode must be required",
        });
    }

    if (isCustom && shortCode) {
      const exists = await Url.findOne({ shortCode });

      if (exists)
        return res.status(400).send({
          success: false,
          message: "ShortCode already Exists",
        });

      finalShortCode = shortCode;
    }

    if (!isCustom) {
      let exists = true;
      do {
        finalShortCode = nanoid(10);
        exists = await Url.findOne({ shortCode: finalShortCode });
      } while (exists);
    }

    const shortUrl = `${process.env.BASE_URL}/r/${finalShortCode}`;

    const url = await Url.create({
      title,
      originalUrl,
      shortCode: finalShortCode,
      shortUrl,
      isProtected,
      isCustom,
      password: hashedPassword,
      user: userId,
    });

    user.usage.urlsCreated++;
    if (isProtected === true) {
      user.usage.protectedUrlsCreated++;
    }
    if (isCustom === true) {
      user.usage.customShortUrlsCreated++;
    }

    await user.save();

    return res.status(201).send({
      success: true,
      message: "Url created successfully!",
      url,
    });
  } catch (error) {
    console.log(error);
    res.status(500).send({
      success: false,
      message: "Internal Server Error",
    });
  }
};

export const getUrlById = async (req, res) => {
  try {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized User",
      });
    }

    const userId = req.user;
    const { id } = req.params;

    const url = await Url.findOne(
      {
        _id: id,
        user: userId,
      },
      {
        password: 0,
        user: 0,
      },
    );

    if (!url) {
      return res.status(404).json({
        success: false,
        message: "URL not found",
      });
    }

    return res.status(200).json({
      success: true,
      url,
    });
  } catch (error) {
    console.log(error);

    return res.status(500).json({
      success: false,
      message: "Internal Server Error!",
    });
  }
};

export const getAllUrlsByUserId = async (req, res) => {
  try {
    if (!req.user) {
      return res
        .status(401)
        .send({ success: false, message: "Unauthorized User" });
    }

    const userId = req.user;

    const urls = await Url.find(
      { user: userId },
      {
        password: 0,
        user: 0,
      },
    );

    return res.status(200).send({
      success: true,
      urls,
    });
  } catch (error) {
    console.log(error);
    return res.status(500).send({
      success: false,
      message: "Internal Server Error!",
    });
  }
};

export const updateUrlByUrlId = async (req, res) => {
  try {
    if (!req.user) {
      return res
        .status(401)
        .send({ success: false, message: "Unauthorized User" });
    }

    const userId = req.user;

    const user = await User.findById(userId).select("-password");

    const { urlId } = req.params;

    const result = updateShortUrlSchema.safeParse(req.body);

    if (!result.success) {
      return res.status(400).send({
        success: false,
        message: result.error.issues,
      });
    }

    const { title, originalUrl, isProtected, password, currentPassword } =
      result.data;

    const url = await Url.findOne({ _id: urlId, user: userId });

    if (!url) {
      return res.status(404).send({
        success: false,
        message: "URL not found or not yours",
      });
    }

    const titleExists = await Url.findOne({
      title,
      user: userId,
      _id: { $ne: urlId },
    });
    if (titleExists)
      return res.status(400).send({
        success: false,
        message: "You already assigned this title to another url",
      });

    let hashedPassword = url.password;

    if (url.isProtected === true) {
      if (!currentPassword)
        return res.status(400).send({
          success: false,
          message: "Invalid Password!",
        });

      const isMatched = await argon2.verify(url.password, currentPassword);

      if (!isMatched)
        return res.status(400).send({
          success: false,
          message: "Invalid Password!",
        });

      if (isProtected === true) {
        if (password) {
          hashedPassword = await argon2.hash(password);
        }
      }

      if (isProtected === false) {
        hashedPassword = null;
      }
    }

    if (url.isProtected === false) {
      if (isProtected === true) {
        if (!password)
          return res.status(400).send({
            success: false,
            message: "Password is required for protected url",
          });

        hashedPassword = await argon2.hash(password);
      }
    }

    const updatedUrl = await Url.findByIdAndUpdate(
      urlId,
      {
        $set: {
          title,
          originalUrl,
          isProtected,
          password: hashedPassword,
        },
      },
      { new: true, runValidators: true },
    );

    const response = updatedUrl.toObject();
    delete response.password;

    if (url.isProtected === false && isProtected === true) {
      user.usage.protectedUrlsCreated++;
    }

    await user.save();

    return res
      .status(200)
      .send({ success: true, message: "Url Updated Successfully", response });
  } catch (error) {
    res.status(500).send({ success: false, message: "Internal Server Error" });
  }
};

export const deleteUrlById = async (req, res) => {
  try {
    if (!req.user) {
      return res
        .status(401)
        .send({ success: false, message: "Unauthorized User" });
    }

    const userId = req.user;

    const { urlId } = req.params;

    const deletedUrl = await Url.findOneAndDelete({ _id: urlId, user: userId });

    if (!deletedUrl) {
      return res.status(404).send({
        success: false,
        message: "URL not found or not yours",
      });
    }

    return res.status(200).send({
      success: true,
      message: "Url Deleted Successfullly!",
    });
  } catch (error) {
    console.log(error);
    return res
      .status(500)
      .send({ success: false, message: "Internal Server Error" });
  }
};
