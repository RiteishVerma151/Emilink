import { useEffect, useMemo, useState } from "react";
import { useParams } from "react-router";
import { toast } from "react-hot-toast";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Tooltip,
  Legend,
  Filler,
} from "chart.js";
import { Line, Bar, Doughnut } from "react-chartjs-2";

import api from "../../lib/axios.js";
import styles from "./AnalyticsPage.module.css";

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Tooltip,
  Legend,
  Filler,
);

const chartFont = {
  family: "Poppins, sans-serif",
};

const chartTextColor = "#8da3ad";
const chartGridColor = "rgba(141, 163, 173, 0.12)";
const chartAccent = "#70fcfd";

const commonPlugins = {
  legend: {
    labels: {
      color: chartTextColor,
      font: chartFont,
      usePointStyle: true,
      padding: 18,
    },
  },
  tooltip: {
    backgroundColor: "#0b151b",
    borderColor: "#263b46",
    borderWidth: 1,
    titleColor: "#ffffff",
    bodyColor: "#8da3ad",
    padding: 12,
  },
};

const commonScales = {
  x: {
    ticks: {
      color: chartTextColor,
      font: chartFont,
    },
    grid: {
      color: chartGridColor,
      drawBorder: false,
    },
  },
  y: {
    beginAtZero: true,
    ticks: {
      color: chartTextColor,
      font: chartFont,
      precision: 0,
    },
    grid: {
      color: chartGridColor,
      drawBorder: false,
    },
  },
};

const getErrorMessage = (error, fallback) => {
  const errorMessage = error?.response?.data?.message;

  if (Array.isArray(errorMessage)) {
    return errorMessage[0]?.message || fallback;
  }

  return errorMessage || fallback;
};

const formatNumber = (number) => {
  return new Intl.NumberFormat("en-IN").format(number || 0);
};

const formatDate = (date) => {
  if (!date) return "-";

  return new Date(date).toLocaleString("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
  });
};

const getChartData = (data, fallback = "Unknown") => {
  return (data || []).map((item) => ({
    label: item?._id || fallback,
    count: item?.count || 0,
  }));
};

const createDoughnutData = (items) => {
  return {
    labels: items.map((item) => item.label),
    datasets: [
      {
        data: items.map((item) => item.count),
        backgroundColor: [
          "#70fcfd",
          "#55c8d0",
          "#3a9299",
          "#28666b",
          "#193f43",
          "#102b2e",
        ],
        borderColor: "#0b151b",
        borderWidth: 3,
      },
    ],
  };
};

const createBarData = (items) => {
  return {
    labels: items.map((item) => item.label),
    datasets: [
      {
        label: "Clicks",
        data: items.map((item) => item.count),
        backgroundColor: chartAccent,
        borderRadius: 5,
        maxBarThickness: 42,
      },
    ],
  };
};

export const AnalyticsPage = () => {
  const { urlId } = useParams();

  const [range, setRange] = useState("7d");

  const [analytics, setAnalytics] = useState(null);
  const [timeSeries, setTimeSeries] = useState([]);

  const [analyticsLoading, setAnalyticsLoading] = useState(true);
  const [timeSeriesLoading, setTimeSeriesLoading] = useState(true);

  const [exportLoading, setExportLoading] = useState(false);

  useEffect(() => {
    if (!urlId) return;

    const fetchAnalytics = async () => {
      setAnalyticsLoading(true);

      try {
        const response = await api.get(`/analytics/${urlId}`);

        setAnalytics(response.data);
      } catch (error) {
        console.log(error);

        toast.error(
          getErrorMessage(error, "Unable to load analytics"),
        );
      } finally {
        setAnalyticsLoading(false);
      }
    };

    fetchAnalytics();
  }, [urlId]);

  useEffect(() => {
    if (!urlId) return;

    const fetchTimeSeries = async () => {
      setTimeSeriesLoading(true);

      try {
        const response = await api.get(
          `/analytics/timeSeries/${urlId}?range=${range}`,
        );

        setTimeSeries(response.data?.timeSeries || []);
      } catch (error) {
        console.log(error);

        setTimeSeries([]);

        toast.error(
          getErrorMessage(
            error,
            "Unable to load time series data",
          ),
        );
      } finally {
        setTimeSeriesLoading(false);
      }
    };

    fetchTimeSeries();
  }, [urlId, range]);

  const handleExportCSV = async () => {
    if (exportLoading) return;

    setExportLoading(true);

    try {
      const response = await api.get(
        `/analytics/csvExport/${urlId}`,
        {
          responseType: "blob",
        },
      );

      const blob = new Blob([response.data], {
        type: "text/csv",
      });

      const downloadUrl =
        window.URL.createObjectURL(blob);

      const link = document.createElement("a");

      link.href = downloadUrl;
      link.download = "analytics.csv";

      document.body.appendChild(link);

      link.click();

      link.remove();

      window.URL.revokeObjectURL(downloadUrl);

      toast.success("Analytics exported successfully");
    } catch (error) {
      console.log(error);

      /*
        Because responseType is blob, backend JSON error
        can also arrive as a Blob.

        Try to read that blob and extract the message.
      */

      try {
        const blob = error?.response?.data;

        if (blob instanceof Blob) {
          const text = await blob.text();

          const parsed = JSON.parse(text);

          toast.error(
            parsed?.message || "Unable to export analytics",
          );
        } else {
          toast.error(
            getErrorMessage(
              error,
              "Unable to export analytics",
            ),
          );
        }
      } catch {
        toast.error("Unable to export analytics");
      }
    } finally {
      setExportLoading(false);
    }
  };

  const topCountries = useMemo(() => {
    return getChartData(
      analytics?.locationData?.topCountries,
    );
  }, [analytics]);

  const topCities = useMemo(() => {
    return getChartData(
      analytics?.locationData?.topCities,
    );
  }, [analytics]);

  const browsers = useMemo(() => {
    return getChartData(
      analytics?.TechData?.browsersData,
    );
  }, [analytics]);

  const devices = useMemo(() => {
    return getChartData(
      analytics?.TechData?.devicesData,
    );
  }, [analytics]);

  const operatingSystems = useMemo(() => {
    return getChartData(
      analytics?.TechData?.operatingSystemsData,
    );
  }, [analytics]);

  const regions = useMemo(() => {
    return getChartData(
      analytics?.TechData?.topRegion,
    );
  }, [analytics]);

  const referrers = useMemo(() => {
    return getChartData(
      analytics?.TechData?.referrerData,
      "Direct",
    );
  }, [analytics]);

  const recentClicks = analytics?.overview || [];

  const selectedRangeClicks = useMemo(() => {
    return timeSeries.reduce(
      (total, item) => total + (item?.clicks || 0),
      0,
    );
  }, [timeSeries]);

  const averageClicks = useMemo(() => {
    if (!timeSeries.length) return 0;

    return Math.round(
      selectedRangeClicks / timeSeries.length,
    );
  }, [selectedRangeClicks, timeSeries]);

  const topCountry = topCountries[0]?.label || "-";
  const topBrowser = browsers[0]?.label || "-";

  const trendChartData = useMemo(() => {
    const labels = timeSeries.map((item) => {
      return (
        item?._id?.hour ||
        item?._id?.date ||
        item?._id?.month ||
        "-"
      );
    });

    return {
      labels,
      datasets: [
        {
          label: "Clicks",
          data: timeSeries.map(
            (item) => item?.clicks || 0,
          ),
          borderColor: chartAccent,
          backgroundColor:
            "rgba(112, 252, 253, 0.10)",
          pointBackgroundColor: chartAccent,
          pointBorderColor: "#0b151b",
          pointBorderWidth: 2,
          pointRadius: 3,
          pointHoverRadius: 6,
          borderWidth: 2,
          tension: 0.35,
          fill: true,
        },
      ],
    };
  }, [timeSeries]);

  const trendChartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    interaction: {
      intersect: false,
      mode: "index",
    },
    plugins: commonPlugins,
    scales: commonScales,
  };

  const doughnutOptions = {
    responsive: true,
    maintainAspectRatio: false,
    cutout: "68%",
    plugins: commonPlugins,
  };

  const barOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: commonPlugins,
    scales: commonScales,
  };

  if (analyticsLoading && !analytics) {
    return (
      <main className={styles.page}>
        <div className={styles.loadingState}>
          <div className={styles.spinner}></div>
          <p>Loading analytics...</p>
        </div>
      </main>
    );
  }

  return (
    <main className={styles.page}>
      <section className={styles.container}>
        {/* HEADER */}

        <div className={styles.header}>
          <div>
            <h1>Analytics</h1>

            <p>
              Understand how your link is performing and
              where your traffic comes from.
            </p>
          </div>

          <div className={styles.headerActions}>
            <button
              className={styles.exportBtn}
              onClick={handleExportCSV}
              disabled={exportLoading}
            >
              {exportLoading
                ? "Exporting..."
                : "Export CSV"}
            </button>

            <select
              className={styles.rangeSelect}
              value={range}
              onChange={(e) => setRange(e.target.value)}
            >
              <option value="24h">
                Last 24 Hours
              </option>

              <option value="7d">
                Last 7 Days
              </option>

              <option value="1m">
                Last 1 Month
              </option>

              <option value="3m">
                Last 3 Months
              </option>

              <option value="6m">
                Last 6 Months
              </option>

              <option value="1y">
                Last 1 Year
              </option>
            </select>
          </div>
        </div>

        {/* STATS */}

        <div className={styles.statsGrid}>
          <div className={styles.statCard}>
            <span>Total Clicks</span>

            <strong>
              {formatNumber(analytics?.clicks)}
            </strong>

            <small>All time</small>
          </div>

          <div className={styles.statCard}>
            <span>Selected Range</span>

            <strong>
              {formatNumber(selectedRangeClicks)}
            </strong>

            <small>
              {range === "24h"
                ? "Last 24 hours"
                : range === "7d"
                  ? "Last 7 days"
                  : range === "1m"
                    ? "Last month"
                    : range === "3m"
                      ? "Last 3 months"
                      : range === "6m"
                        ? "Last 6 months"
                        : "Last year"}
            </small>
          </div>

          <div className={styles.statCard}>
            <span>Average</span>

            <strong>
              {formatNumber(averageClicks)}
            </strong>

            <small>Clicks per period</small>
          </div>

          <div className={styles.statCard}>
            <span>Top Country</span>

            <strong className={styles.statText}>
              {topCountry}
            </strong>

            <small>Most traffic</small>
          </div>

          <div className={styles.statCard}>
            <span>Top Browser</span>

            <strong className={styles.statText}>
              {topBrowser}
            </strong>

            <small>Most used</small>
          </div>
        </div>

        {/* TREND */}

        <section className={styles.section}>
          <div className={styles.sectionHeader}>
            <div>
              <h2>Click Performance</h2>

              <p>
                Click activity over the selected time
                range.
              </p>
            </div>

            {timeSeriesLoading && (
              <span className={styles.loadingText}>
                Updating...
              </span>
            )}
          </div>

          <div className={styles.chartCard}>
            {timeSeries.length > 0 ? (
              <div className={styles.largeChart}>
                <Line
                  data={trendChartData}
                  options={trendChartOptions}
                />
              </div>
            ) : (
              <EmptyState message="No click data available for this range." />
            )}
          </div>
        </section>

        {/* LOCATION */}

        <section className={styles.section}>
          <div className={styles.sectionHeader}>
            <div>
              <h2>Location</h2>

              <p>
                See where your visitors are coming from.
              </p>
            </div>
          </div>

          <div className={styles.chartGrid}>
            <ChartCard
              title="Top Countries"
              description="Countries generating the most clicks."
              items={topCountries}
              type="doughnut"
              doughnutOptions={doughnutOptions}
            />

            {topCities.length > 0 && (
              <ChartCard
                title="Top Cities"
                description="Cities with the highest traffic."
                items={topCities}
                type="bar"
                barOptions={barOptions}
              />
            )}
          </div>
        </section>

        {/* TECHNOLOGY */}

        <section className={styles.section}>
          <div className={styles.sectionHeader}>
            <div>
              <h2>Technology</h2>

              <p>
                Understand the devices and browsers used
                by your visitors.
              </p>
            </div>
          </div>

          <div className={styles.chartGrid}>
            {browsers.length > 0 && (
              <ChartCard
                title="Browsers"
                description="Browser distribution."
                items={browsers}
                type="doughnut"
                doughnutOptions={doughnutOptions}
              />
            )}

            {devices.length > 0 && (
              <ChartCard
                title="Devices"
                description="Device distribution."
                items={devices}
                type="bar"
                barOptions={barOptions}
              />
            )}

            {operatingSystems.length > 0 && (
              <ChartCard
                title="Operating Systems"
                description="Operating systems used by visitors."
                items={operatingSystems}
                type="doughnut"
                doughnutOptions={doughnutOptions}
              />
            )}
          </div>
        </section>

        {/* PREMIUM DATA */}

        {regions.length > 0 || referrers.length > 0 ? (
          <section className={styles.section}>
            <div className={styles.sectionHeader}>
              <div>
                <h2>Traffic Sources</h2>

                <p>
                  Understand where your visitors are
                  coming from.
                </p>
              </div>
            </div>

            <div className={styles.chartGrid}>
              {regions.length > 0 && (
                <ChartCard
                  title="Top Regions"
                  description="Regions generating the most clicks."
                  items={regions}
                  type="bar"
                  barOptions={barOptions}
                />
              )}

              {referrers.length > 0 && (
                <ChartCard
                  title="Referrers"
                  description="Sources that sent visitors to your link."
                  items={referrers}
                  type="bar"
                  barOptions={barOptions}
                />
              )}
            </div>
          </section>
        ) : null}

        {/* RECENT CLICKS */}

        <section className={styles.section}>
          <div className={styles.sectionHeader}>
            <div>
              <h2>Recent Clicks</h2>

              <p>
                Latest click activity available on your
                current plan.
              </p>
            </div>
          </div>

          <div className={styles.tableCard}>
            {recentClicks.length > 0 ? (
              <div className={styles.tableWrapper}>
                <table>
                  <thead>
                    <tr>
                      <th>Clicked At</th>
                      <th>Country</th>
                      <th>City</th>
                      <th>Device</th>
                      <th>Browser</th>
                      <th>Operating System</th>
                      <th>Referrer</th>
                    </tr>
                  </thead>

                  <tbody>
                    {recentClicks.map((click) => (
                      <tr key={click._id}>
                        <td>
                          {formatDate(click.clickedAt)}
                        </td>

                        <td>
                          {click.country || "-"}
                        </td>

                        <td>
                          {click.city || "-"}
                        </td>

                        <td>
                          {click.device || "-"}
                        </td>

                        <td>
                          {click.browser || "-"}
                        </td>

                        <td>
                          {click.operatingSystem || "-"}
                        </td>

                        <td>
                          {click.referrer || "Direct"}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <EmptyState message="No click records available." />
            )}
          </div>
        </section>
      </section>
    </main>
  );
};

const ChartCard = ({
  title,
  description,
  items,
  type,
  doughnutOptions,
  barOptions,
}) => {
  return (
    <div className={styles.chartCard}>
      <div className={styles.chartHeader}>
        <div>
          <h3>{title}</h3>

          <p>{description}</p>
        </div>

        <span>{items.length}</span>
      </div>

      <div className={styles.smallChart}>
        {type === "doughnut" ? (
          <Doughnut
            data={createDoughnutData(items)}
            options={doughnutOptions}
          />
        ) : (
          <Bar
            data={createBarData(items)}
            options={barOptions}
          />
        )}
      </div>
    </div>
  );
};

const EmptyState = ({ message }) => {
  return (
    <div className={styles.emptyState}>
      <div className={styles.emptyIcon}>—</div>

      <p>{message}</p>
    </div>
  );
};