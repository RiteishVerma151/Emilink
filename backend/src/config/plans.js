export const PLANS = {
  BASIC: {
    monthlyLimits: {
      maxUrls: 10,
      maxProtectedUrls: 2,
      maxCustomShortUrls: 2,
      maxApiRequests: 1000,
    },

    analyticsLevel: "BASIC",
    maxAnalyticsTableData: 200,

    csvExport: {
      isAllowed: false,
      maxClickLogs: 0,
    },

    price: 0,
    priceSuffix: "",
    durationDays: 0,
    description: "Perfect for getting started.",
  },

  STANDARD: {
    monthlyLimits: {
      maxUrls: 1000,
      maxProtectedUrls: 1000,
      maxCustomShortUrls: 1000,
      maxApiRequests: 20000,
    },

    analyticsLevel: "STANDARD",
    maxAnalyticsTableData: 500,

    csvExport: {
      isAllowed: true,
      maxClickLogs: 10000,
    },

    price: 299,
    priceSuffix: "/ 28 days",
    durationDays: 28,
    description: "For growing projects and developers.",
  },

  PREMIUM: {
    monthlyLimits: {
      maxUrls: 4000,
      maxProtectedUrls: 4000,
      maxCustomShortUrls: 4000,
      maxApiRequests: 100000,
    },

    analyticsLevel: "PREMIUM",
    maxAnalyticsTableData: 1000,

    csvExport: {
      isAllowed: true,
      maxClickLogs: 1000000,
    },

    price: 799,
    priceSuffix: "/ 28 days",
    durationDays: 28,
    description: "For power users and large applications.",
  },
};