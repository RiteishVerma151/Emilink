import { UAParser } from "ua-parser-js";
import Url from "../models/Url.js";
import {
  redirectUrlSchema,
  verifyAndRedirectSchema,
} from "../validators/redirectValidator.js";
import argon2 from "argon2";
import Analytics from "../models/Analytics.js";

export const redirectToShortUrl = async (req, res) => {
  try {
    const result = redirectUrlSchema.safeParse(req.params);

    if (!result.success) {
      return res.status(400).send({
        success: false,
        message: result.error.issues,
      });
    }

    const { shortCode } = result.data;

    const url = await Url.findOne({ shortCode });

    if (!url) {
      return res.status(404).send({
        success: false,
        message: "ShortCode do not exists",
      });
    }

    const parser = new UAParser(req.headers["user-agent"]);
    const operatingSystem = parser.getOS().name || "Unknown";
    const browser = parser.getBrowser().name || "Unknown";
    const device = parser.getDevice().type || "Desktop";

    const userAgent = req.headers["user-agent"];
    const referrer = req.headers.referer || "Direct";

    const ipAddress = req.ip;

    const response = await fetch(
      `http://ip-api.com/json/2401:4900:c11c:bc:79d6:e55e:ffef:c2c3`,
    );
    const data = await response.json();

    const country = data.country || "Unknown";
    const city = data.city || "Unknown";
    const region = data.region || "Unknown";

    await Url.findByIdAndUpdate(url._id, {
      $inc: {
        clicks: 1,
      },
    });

    const analytics = await Analytics.create({
      url,
      user: url.user,
      ipAddress,
      country,
      city,
      region,
      device,
      browser,
      operatingSystem,
      referrer,
    });

    if (url.isProtected === true) {
      return res.redirect(`${process.env.FRONTEND_URL}/password/${shortCode}`);
    }

    return res.redirect(302, url.originalUrl);
  } catch (error) {
    console.log(error);
    res.status(500).send({
      success: false,
      message: "Internal Server Error",
    });
  }
};

export const verifyAndRedirect = async (req, res) => {
  try {
    const result = verifyAndRedirectSchema.safeParse(req.body);

    if (!result.success) {
      return res.status(400).send({
        success: false,
        message: result.error.issues,
      });
    }

    const { shortCode, password } = result.data;

    const url = await Url.findOne({ shortCode });

    if (!url) {
      return res.status(404).send({
        success: false,
        message: "ShortCode do not exists",
      });
    }

    const isMatched = await argon2.verify(url.password, password);

    if (!isMatched) {
      return res.status(400).send({
        success: false,
        message: "Incorrect Password",
      });
    }

    return res.status(200).send({
      success: true,
      message: "verified password Successfull",
      originalUrl: url.originalUrl,
    });
  } catch (error) {
    console.log(error);
    res.status(500).send({
      success: false,
      message: "Internal Server Error",
    });
  }
};
