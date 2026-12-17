import Url from "../models/Url.js";
import Analytics from "../models/Analytics.js";
import { UAParser } from "ua-parser-js";
import argon2 from "argon2";

import {
  redirectUrlSchema,
  verifyAndRedirectSchema,
} from "../validators/redirectValidator.js";

const getLocationFromIP = async (ipAddress) => {
  try {
    if (!ipAddress || ipAddress === "Unknown") {
      return {
        country: "Unknown",
        city: "Unknown",
        region: "Unknown",
      };
    }

    const response = await fetch(
      `http://ip-api.com/json/${encodeURIComponent(ipAddress)}?fields=status,country,city,regionName`,
      {
        signal: AbortSignal.timeout(3000),
      }
    );

    if (!response.ok) {
      throw new Error("Geolocation API failed");
    }

    const data = await response.json();

    if (data.status !== "success") {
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
    console.log("IP Geolocation Error:", error.message);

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
        message: "ShortCode do not exists",
      });
    }

    const parser = new UAParser(
      req.headers["user-agent"]
    );

    const operatingSystem =
      parser.getOS().name || "Unknown";

    const browser =
      parser.getBrowser().name || "Unknown";

    const device =
      parser.getDevice().type || "Desktop";

    const referrer = req.headers.referer || "Direct";

    const ipAddress = req.ip || "Unknown";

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
        `${process.env.FRONTEND_URL}/password/${shortCode}`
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
        message: "ShortCode do not exists",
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
      password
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
