
import Url from "../models/Url.js";
import Analytics from "../models/Analytics.js";
import { UAParser } from "ua-parser-js";
import { isbot } from "isbot";
import argon2 from "argon2";

import {
  redirectUrlSchema,
  verifyAndRedirectSchema,
} from "../validators/redirectValidator.js";

const getLocationFromIP = async (ipAddress) => {
  try {
    console.log("IP RECEIVED:", ipAddress);

    const response = await fetch(
      `http://ip-api.com/json/${encodeURIComponent(ipAddress)}?fields=status,message,country,city,regionName,query`,
    );

    const data = await response.json();

    console.log("IP API STATUS:", response.status);
    console.log("IP API DATA:", data);

    if (data.status !== "success") {
      console.log("GEOLOCATION FAILED:", data.message);

      return {
        country: "Unknown",
        city: "Unknown",
        region: "Unknown",
      };
    }

    return {
      country: data.country || "Unknown",
      city: data.city || "Unknown",
      region: data.regionName || "Unknown",
    };
  } catch (error) {
    console.log("GEOLOCATION ERROR:", error.message);

    return {
      country: "Unknown",
      city: "Unknown",
      region: "Unknown",
    };
  }
};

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
        message: "ShortCode does not exist",
      });
    }

    const userAgent = req.headers["user-agent"] || "";

    const parser = new UAParser(userAgent);

    const isBotVisitor = isbot(userAgent);

    const operatingSystem = parser.getOS().name || "Unknown";

    const browser = parser.getBrowser().name || "Unknown";

    const deviceInfo = parser.getDevice();

    const device = isBotVisitor
      ? "Bot"
      : deviceInfo.type || "Desktop";

    console.log("USER AGENT:", userAgent);
    console.log("IS BOT:", isBotVisitor);
    console.log("DEVICE:", device);

    const referrer = req.headers.referer || "Direct";

    const forwardedFor = req.headers["x-forwarded-for"];

    const ipAddress = forwardedFor
      ? forwardedFor.split(",")[0].trim()
      : req.ip;

    console.log("VISITOR IP:", ipAddress);
    console.log("FORWARDED FOR:", forwardedFor);

    const { country, city, region } =
      await getLocationFromIP(ipAddress);

    await Url.findByIdAndUpdate(url._id, {
      $inc: {
        clicks: 1,
      },
    });

    await Analytics.create({
      url: url._id,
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
      return res.redirect(
        `${process.env.FRONTEND_URL}/password/${shortCode}`,
      );
    }

    return res.redirect(302, url.originalUrl);
  } catch (error) {
    console.log(error);

    return res.status(500).send({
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
        message: "ShortCode does not exist",
      });
    }

    if (!url.isProtected || !url.password) {
      return res.status(400).send({
        success: false,
        message: "This URL is not password protected",
      });
    }

    const isMatched = await argon2.verify(
      url.password,
      password,
    );

    if (!isMatched) {
      return res.status(400).send({
        success: false,
        message: "Incorrect Password",
      });
    }

    return res.status(200).send({
      success: true,
      message: "Verified password successfully",
      originalUrl: url.originalUrl,
    });
  } catch (error) {
    console.log(error);

    return res.status(500).send({
      success: false,
      message: "Internal Server Error",
    });
  }
};
