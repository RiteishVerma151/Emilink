import { FaLink, FaLock, FaMagic, FaSearch } from "react-icons/fa";
import styles from "./MyUrlSection.module.css";
import { HiMiniArrowsUpDown } from "react-icons/hi2";
import { IoCopyOutline } from "react-icons/io5";
import { LuSquareArrowOutUpRight } from "react-icons/lu";
import { MdDelete } from "react-icons/md";
import { MdEdit } from "react-icons/md";
import { VscGraph } from "react-icons/vsc";
import { useEffect, useState } from "react";
import api from "../../lib/axios.js";
import { GiClick } from "react-icons/gi";
import { useNavigate } from "react-router";
import toast from "react-hot-toast";

export const MyUrlSection = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [analytics, setAnalytics] = useState();
  const [search, setSearch] = useState("");
  const [activeFilter, setActiveFilter] = useState("all");
  const [sortBy, setSortBy] = useState("asc");

  const navigate = useNavigate();

  const handleDelete = async (url) => {
    try {
      const response = await api.delete(`/url/${url._id}`);

      setData((prev) => ({
        ...prev,
        urls: prev.urls.filter((item) => item._id !== url._id),
      }));

      setAnalytics((prev) => ({
        ...prev,
        totalUrls: prev.totalUrls - 1,
        totalProtectedUrls: prev.totalProtectedUrls - (url.isProtected ? 1 : 0),
        totalCustomUrls: prev.totalCustomUrls - (url.isCustom ? 1 : 0),
        totalClicks: prev.totalClicks - url.clicks,
      }));

      toast.success(response.data.message);
    } catch (error) {
      console.log(error);

      const errorMessage = error.response?.data?.message;

      const message = Array.isArray(errorMessage)
        ? errorMessage[0]?.message
        : errorMessage;

      toast.error(
        typeof message === "string" && message.trim()
          ? message
          : "Failed. Please try again.",
      );
    }
  };

  useEffect(() => {
    const fetchUrls = async () => {
      setLoading(true);
      try {
        const response = await api.get("/url");
        setData(response.data);
        console.log(response.data);

        const analytics = {
          totalUrls: 0,
          totalProtectedUrls: 0,
          totalCustomUrls: 0,
          totalClicks: 0,
        };

        for (const url of response.data.urls) {
          if (url.isProtected) {
            analytics.totalProtectedUrls++;
          }
          if (url.isCustom) {
            analytics.totalCustomUrls++;
          }
          analytics.totalClicks += url.clicks;
          analytics.totalUrls++;
        }
        setAnalytics(analytics);

        setLoading(false);
      } catch (error) {
        console.log(error);
        setError(true);
      } finally {
        setLoading(false);
      }
    };
    fetchUrls();
  }, []);

  if (loading) {
    return (
      <div className={styles.loading}>
        <h1>Loading..</h1>
      </div>
    );
  }

  if (error) {
    return (
      <div className={styles.error}>
        <h1>An Error Occured</h1>
      </div>
    );
  }

  const filteredUrls = data?.urls
    .filter((url) => {
      const matchSearches = url.title
        .toLowerCase()
        .includes(search.toLowerCase());

      const matchFilter =
        activeFilter === "all" ||
        (activeFilter === "protected" && url.isProtected) ||
        (activeFilter === "custom" && url.isCustom);

      return matchSearches && matchFilter;
    })
    .sort((a, b) => {
      if (sortBy === "asc") {
        return new Date(b.createdAt) - new Date(a.createdAt);
      }

      if (sortBy === "desc") {
        return new Date(a.createdAt) - new Date(b.createdAt);
      }

      if (sortBy === "mostClicked") {
        return b.clicks - a.clicks;
      }
    });

  return (
    <div className={styles.MyUrlSection}>
      <div className={styles.analyticsSection}>
        {analytics &&
          Object.entries(analytics).map(([key, value]) => {
            return (
              <div className={styles.analyticsSectionCard} key={key}>
                <div className={styles.analyticsContent}>
                  <h4>
                    {key === "totalClicks"
                      ? "Total Clicks"
                      : key === "totalCustomUrls"
                        ? "Custom URLs"
                        : key === "totalProtectedUrls"
                          ? "Protected URLs"
                          : key === "totalUrls"
                            ? "Total URLs"
                            : ""}
                  </h4>

                  <p>
                    <span>{value}</span>
                  </p>
                </div>

                <div className={styles.iconCnt}>
                  {key === "totalClicks" ? (
                    <GiClick />
                  ) : key === "totalCustomUrls" ? (
                    <FaMagic />
                  ) : key === "totalProtectedUrls" ? (
                    <FaLock />
                  ) : key === "totalUrls" ? (
                    <FaLink />
                  ) : (
                    ""
                  )}
                </div>
              </div>
            );
          })}
      </div>
      <div className={styles.filtersSection}>
        <div className={styles.SearchCnt}>
          <p>Search URLs</p>
          <div className={styles.searchInputCnt}>
            <div>
              <FaSearch color="#6af0ff" />
            </div>
            <input
              type="text"
              placeholder="Search Title, Original Url, ShortCode"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>
        <div className={styles.filterCnt}>
          <div className={styles.filterTabsCnt}>
            <div
              className={`${styles.filterTabs} ${activeFilter === "all" ? styles.activeFilter : ""}`}
              onClick={() => setActiveFilter("all")}
            >
              <p>All</p>
            </div>
            <div
              className={`${styles.filterTabs} ${activeFilter === "protected" ? styles.activeFilter : ""}`}
              onClick={() => setActiveFilter("protected")}
            >
              <FaLock className={styles.filterIcon} />
              <p>Protected</p>
            </div>
            <div
              className={`${styles.filterTabs} ${activeFilter === "custom" ? styles.activeFilter : ""}`}
              onClick={() => setActiveFilter("custom")}
            >
              <FaMagic className={styles.filterIcon} />
              <p>Custom</p>
            </div>
          </div>
          <div className={styles.selectTabCnt}>
            <HiMiniArrowsUpDown />
            <select
              className={styles.selectTab}
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
            >
              <option value="asc">Created: Newest First</option>
              <option value="desc">Created: Oldest First</option>
              <option value="mostClicked">Most Clicked</option>
            </select>
          </div>
        </div>
      </div>
      <div className={styles.allUrlsSection}>
        {filteredUrls.length === 0 ? (
          <div className={styles.noUrls}>
            <h3>No URLs Found</h3>
          </div>
        ) : (
          filteredUrls.map((url) => {
            return (
              <div className={styles.UrlsCnt} key={url._id}>
                <div className={styles.allUrlsLeftCnt}>
                  <div className={styles.titleCnt}>
                    <h3>{url.title}</h3>
                  </div>
                  <div className={styles.linksCnt}>
                    <div className={styles.shortUrlCnt}>
                      <p>{url.shortUrl}</p>
                      <IoCopyOutline
                        onClick={() =>{
                          navigator.clipboard.writeText(url.shortUrl)
                          toast.success("Short Url Copied Successfully!")
                        }
                        }
                      />
                    </div>
                    <div className={styles.longUrlCnt}>
                      <ul>
                        <li>{url.originalUrl}</li>
                      </ul>
                      <div className={styles.redirectIcon}>
                        <LuSquareArrowOutUpRight
                          color={"#6af0ff"}
                          size={"20px"}
                          onClick={() => window.open(url.originalUrl, "_blank")}
                        />
                      </div>
                    </div>
                  </div>
                </div>
                <div className={styles.allUrlsRightCnt}>
                  <div className={styles.leftDetailsCnt}>
                    <p>
                      <span>{url.clicks}</span> clicks
                    </p>
                    <p>
                      {new Date(url.createdAt).toLocaleDateString("en-US", {
                        month: "short",
                        day: "numeric",
                        year: "numeric",
                      })}
                    </p>
                  </div>
                  <div className={styles.rightDetailsCnt}>
                    <div
                      className={styles.editBtn}
                      onClick={() => navigate(`/link/edit/${url._id}`)}
                    >
                      <MdEdit />
                    </div>
                    <div
                      className={styles.analyticsBtn}
                      onClick={() => navigate(`/analytics/${url._id}`)}
                    >
                      <VscGraph />
                    </div>
                    <div
                      className={styles.deleteBtn}
                      onClick={() =>
                        toast((t) => (
                          <div className={styles.confirmToast}>
                            <p>Are you sure you want to delete this URL?</p>

                            <div className={styles.confirmToastBtns}>
                              <button
                                className={styles.confirmYes}
                                onClick={() => {
                                  toast.dismiss(t.id);
                                  handleDelete(url);
                                }}
                              >
                                Yes
                              </button>

                              <button
                                className={styles.confirmNo}
                                onClick={() => toast.dismiss(t.id)}
                              >
                                No
                              </button>
                            </div>
                          </div>
                        ))
                      }
                    >
                      <MdDelete />
                    </div>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
