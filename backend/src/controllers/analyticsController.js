import mongoose from "mongoose";
import Analytics from "../models/Analytics.js";
import Url from "../models/Url.js";
import { format } from "@fast-csv/format";

export const getAnalyticsById = async (req, res) => {
  try {
    if (!req.user) {
      return res
        .status(401)
        .send({ success: false, message: "Unauthorized User" });
    }

    const { urlId } = req.params;

    const url = await Url.findById(urlId).select("clicks");

    if (!url) {
      return res.status(404).send({
        success: false,
        message: "URL not found",
      });
    }

    const { clicks } = url;

    let projection;
    let locationData = {};
    let TechData = {};

    if (req.analyticsDetails.analyticsLevel === "BASIC") {
      projection = { clickedAt: 1, country: 1, _id: 1 };
      locationData.topCountries = await Analytics.aggregate([
        {
          $match: {
            url: new mongoose.Types.ObjectId(urlId),
            user: new mongoose.Types.ObjectId(req.user),
          },
        },
        {
          $group: {
            _id: "$country",
            count: { $sum: 1 },
          },
        },
        {
          $sort: {
            count: -1,
          },
        },
        {
          $limit: 3,
        },
      ]);
    } else if (req.analyticsDetails.analyticsLevel === "STANDARD") {
      projection = {
        clickedAt: 1,
        country: 1,
        _id: 1,
        city: 1,
        device: 1,
        browser: 1,
      };
      locationData.topCountries = await Analytics.aggregate([
        {
          $match: {
            url: new mongoose.Types.ObjectId(urlId),
            user: new mongoose.Types.ObjectId(req.user),
          },
        },
        {
          $group: {
            _id: "$country",
            count: { $sum: 1 },
          },
        },
        {
          $sort: {
            count: -1,
          },
        },
        {
          $limit: 3,
        },
      ]);
      locationData.topCities = await Analytics.aggregate([
        {
          $match: {
            url: new mongoose.Types.ObjectId(urlId),
            user: new mongoose.Types.ObjectId(req.user),
          },
        },
        {
          $group: {
            _id: "$city",
            count: { $sum: 1 },
          },
        },
        {
          $sort: {
            count: -1,
          },
        },
        {
          $limit: 3,
        },
      ]);
      TechData.browsersData = await Analytics.aggregate([
        {
          $match: {
            url: new mongoose.Types.ObjectId(urlId),
            user: new mongoose.Types.ObjectId(req.user),
          },
        },
        {
          $group: {
            _id: "$browser",
            count: { $sum: 1 },
          },
        },
        {
          $sort: {
            count: -1,
          },
        },
      ]);
      TechData.devicesData = await Analytics.aggregate([
        {
          $match: {
            url: new mongoose.Types.ObjectId(urlId),
            user: new mongoose.Types.ObjectId(req.user),
          },
        },
        {
          $group: {
            _id: "$device",
            count: { $sum: 1 },
          },
        },
        {
          $sort: {
            count: -1,
          },
        },
      ]);
    } else if (req.analyticsDetails.analyticsLevel === "PREMIUM") {
      projection = {
        clickedAt: 1,
        country: 1,
        city: 1,
        region: 1,
        device: 1,
        browser: 1,
        operatingSystem: 1,
        referrer: 1,
        ipAddress: 1,
      };
      locationData.topCountries = await Analytics.aggregate([
        {
          $match: {
            url: new mongoose.Types.ObjectId(urlId),
            user: new mongoose.Types.ObjectId(req.user),
          },
        },
        {
          $group: {
            _id: "$country",
            count: { $sum: 1 },
          },
        },
        {
          $sort: {
            count: -1,
          },
        },
        {
          $limit: 3,
        },
      ]);
      locationData.topCities = await Analytics.aggregate([
        {
          $match: {
            url: new mongoose.Types.ObjectId(urlId),
            user: new mongoose.Types.ObjectId(req.user),
          },
        },
        {
          $group: {
            _id: "$city",
            count: { $sum: 1 },
          },
        },
        {
          $sort: {
            count: -1,
          },
        },
        {
          $limit: 3,
        },
      ]);
      TechData.browsersData = await Analytics.aggregate([
        {
          $match: {
            url: new mongoose.Types.ObjectId(urlId),
            user: new mongoose.Types.ObjectId(req.user),
          },
        },
        {
          $group: {
            _id: "$browser",
            count: { $sum: 1 },
          },
        },
        {
          $sort: {
            count: -1,
          },
        },
      ]);
      TechData.devicesData = await Analytics.aggregate([
        {
          $match: {
            url: new mongoose.Types.ObjectId(urlId),
            user: new mongoose.Types.ObjectId(req.user),
          },
        },
        {
          $group: {
            _id: "$device",
            count: { $sum: 1 },
          },
        },
        {
          $sort: {
            count: -1,
          },
        },
      ]);
      TechData.operatingSystemsData = await Analytics.aggregate([
        {
          $match: {
            url: new mongoose.Types.ObjectId(urlId),
            user: new mongoose.Types.ObjectId(req.user),
          },
        },
        {
          $group: {
            _id: "$operatingSystem",
            count: { $sum: 1 },
          },
        },
        {
          $sort: {
            count: -1,
          },
        },
      ]);
      TechData.topRegion = await Analytics.aggregate([
        {
          $match: {
            url: new mongoose.Types.ObjectId(urlId),
            user: new mongoose.Types.ObjectId(req.user),
          },
        },
        {
          $group: {
            _id: "$region",
            count: { $sum: 1 },
          },
        },
        {
          $sort: {
            count: -1,
          },
        },
        {
          $limit: 3,
        },
      ]);
      TechData.referrerData = await Analytics.aggregate([
        {
          $match: {
            url: new mongoose.Types.ObjectId(urlId),
            user: new mongoose.Types.ObjectId(req.user),
          },
        },
        {
          $group: {
            _id: "$referrer",
            count: { $sum: 1 },
          },
        },
        {
          $sort: {
            count: -1,
          },
        },
      ]);
    }

    const overview = await Analytics.find(
      { url: urlId, user: req.user },
      projection ? projection : {},
    )
      .sort({ clickedAt: -1 })
      .limit(req.analyticsDetails.maxAnalyticsTableData);

    return res.status(200).send({
      success: true,
      clicks,
      overview,
      TechData,
      locationData,
    });
  } catch (error) {
    console.log(error);
    return res
      .status(500)
      .send({ success: false, message: "Internal Server Error" });
  }
};

export const getTimeSeriesData = async (req, res) => {
  try {
    if (!req.user) {
      return res
        .status(401)
        .send({ success: false, message: "Unauthorized User" });
    }

    const { urlId } = req.params;
    const { range } = req.query;

    if (
      range !== "24h" &&
      range !== "7d" &&
      range !== "1m" &&
      range !== "3m" &&
      range !== "6m" &&
      range !== "1y"
    ) {
      return res.status(400).send({
        success: false,
        message:
          "TimeSeries data can be only for recent 24 hours, 1 month, 3 month, 6 month, 1 year",
      });
    }

    const url = await Url.findById(urlId);
    if (!url) {
      return res.status(404).send({
        success: false,
        message: "URL not found",
      });
    }
    if (url.user.toString() !== req.user) {
      return res.status(403).send({
        success: false,
        message: "Forbidden",
      });
    }

    let timeSeries = [];

    if (range === "24h") {
      const startDate = new Date();
      startDate.setHours(startDate.getHours() - 24);
      timeSeries = await Analytics.aggregate([
        {
          $match: {
            url: url._id,
            clickedAt: {
              $gte: startDate,
              $lte: new Date(),
            },
          },
        },
        {
          $group: {
            _id: {
              hour: {
                $dateToString: {
                  format: "%H:00",
                  date: "$clickedAt",
                },
              },
            },
            clicks: { $sum: 1 },
          },
        },
        {
          $sort: {
            "_id.hour": 1,
          },
        },
      ]);
    } else if (range === "7d") {
      const startDate = new Date();
      startDate.setDate(startDate.getDate() - 7);
      timeSeries = await Analytics.aggregate([
        {
          $match: {
            url: url._id,
            clickedAt: {
              $gte: startDate,
              $lte: new Date(),
            },
          },
        },
        {
          $group: {
            _id: {
              date: {
                $dateToString: {
                  format: "%Y-%m-%d",
                  date: "$clickedAt",
                },
              },
            },
            clicks: { $sum: 1 },
          },
        },
        {
          $sort: {
            "_id.date": 1,
          },
        },
      ]);
    } else if (range === "1m") {
      const startDate = new Date();
      startDate.setMonth(startDate.getMonth() - 1);
      timeSeries = await Analytics.aggregate([
        {
          $match: {
            url: url._id,
            clickedAt: {
              $gte: startDate,
              $lte: new Date(),
            },
          },
        },
        {
          $group: {
            _id: {
              date: {
                $dateToString: {
                  format: "%Y-%m-%d",
                  date: "$clickedAt",
                },
              },
            },
            clicks: { $sum: 1 },
          },
        },
        {
          $sort: {
            "_id.date": 1,
          },
        },
      ]);
    } else if (range === "3m" || range === "6m" || range === "1y") {
      let val;
      if (range === "3m") {
        val = 3;
      }
      if (range === "6m") {
        val = 6;
      }
      if (range === "1y") {
        val = 12;
      }
      const startDate = new Date();
      startDate.setMonth(startDate.getMonth() - val);
      timeSeries = await Analytics.aggregate([
        {
          $match: {
            url: url._id,
            clickedAt: {
              $gte: startDate,
              $lte: new Date(),
            },
          },
        },
        {
          $group: {
            _id: {
              month: {
                $dateToString: {
                  format: "%Y-%m",
                  date: "$clickedAt",
                },
              },
            },
            clicks: { $sum: 1 },
          },
        },
        {
          $sort: {
            "_id.month": 1,
          },
        },
      ]);
    }

    return res.status(200).send({
      success: true,
      timeSeries,
    });
  } catch (error) {
    console.log(error);
    return res
      .status(500)
      .send({ success: false, message: "Internal Server Error" });
  }
};

export const exportAnalyticsCSV = async (req, res) => {
  try {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized",
      });
    }

    const { urlId } = req.params;

    const url = await Url.findOne({
      _id: urlId,
      user: req.user,
    });

    if (!url) {
      return res.status(404).json({
        success: false,
        message: "URL not found",
      });
    }

    if (!req.csvDetails.isAllowed) {
      return res.status(400).send({
        success: false,
        message: "CSV Export is not allowed. Please upgrade your plan",
      });
    }

    res.setHeader("Content-Type", "text/csv");
    res.setHeader(
      "Content-Disposition",
      `attachment; filename=${url.shortCode}-analytics.csv`,
    );

    const csvStream = format({
      headers: true,
    });

    csvStream.pipe(res);

    let serialNumber = 1;

    const cursor = Analytics.find({
      url: urlId,
      user: req.user,
    })
      .sort({ clickedAt: -1 })
      .limit(req.csvDetails.csvExportLimit)
      .cursor();

    for await (const click of cursor) {
      csvStream.write({
        "Sr. No.": serialNumber++,
        "Clicked At": click.clickedAt,
        Country: click.country || "-",
        Region: click.region || "-",
        City: click.city || "-",
        Device: click.device || "-",
        Browser: click.browser || "-",
        "Operating System": click.operatingSystem || "-",
        Referrer: click.referrer || "Direct",
        "IP Address": click.ipAddress || "-",
      });
    }

    csvStream.end();
  } catch (error) {
    console.error(error);

    if (!res.headersSent) {
      return res.status(500).json({
        success: false,
        message: "Internal Server Error",
      });
    }

    res.end();
  }
};
