import { FaKey, FaLink, FaPlus } from "react-icons/fa";
import styles from "./DashBoardPage.module.css";
import { LuCrown } from "react-icons/lu";
import { PlanAndRewardsSection } from "../../components/PlanAndRewardsSection/PlanAndRewardsSection";
import { ApiManagementSection } from "../../components/ApiManagementSection/ApiManagementSection";
import { MyUrlSection } from "../../components/MyUrlsSection/MyUrlSection";
import { useState } from "react";
import { useNavigate } from "react-router";
import { useAuth } from "../../context/AuthContext";

export const DashBoardPage = () => {
  const [page, setPage] = useState("url");

  const { user } = useAuth();

  const navigate = useNavigate()

  return (
    <div className={styles.DashBoardCnt}>
      <div className={styles.header}>
        <div className={styles.headingLeftCnt}>
          <h1>
            PowerFull <span>Dashboard</span>
          </h1>
          <p>
            Next-Gen URL Shortener, Powerful Dashboard & Developer API Portal
          </p>
        </div>
        <div className={styles.headingRightCnt}>
          <div className={styles.plan}>
            <div className={styles.planIcon}>
              <LuCrown />
            </div>
            <div className={styles.planContent}>
              <p style={{ color: "lightGray", fontSize: "0.8rem" }}>
                Active Plan
              </p>
              <p
                style={{
                  color: "#6af0ff",
                  fontSize: "0.8rem",
                  fontWeight: "bolder",
                }}
              >
                {user ? user.subscription.plan : "Basic Plan"}
              </p>
            </div>
          </div>
          <div className={styles.createBtn} onClick={()=>navigate("/link/create")}>
            <div className={styles.createIcon}>
              <FaPlus />
            </div>
            <h4>Create ShortURL</h4>
          </div>
        </div>
      </div>
      <div className={styles.dashBoardTabsSection}>
        <button
          className={`${styles.dashBoardTabs} ${page === "url" ? styles.activeTab : ""}`}
          onClick={() => setPage("url")}
        >
          <FaLink />
          <h4>My Urls</h4>
        </button>
        <button
          className={`${styles.dashBoardTabs} ${page === "apiManagement" ? styles.activeTab : ""}`}
          onClick={() => setPage("apiManagement")}
        >
          <FaKey />
          <h4>Api Key Management</h4>
        </button>
        <button
          className={`${styles.dashBoardTabs} ${page === "planAndRewards" ? styles.activeTab : ""}`}
          onClick={() => setPage("planAndRewards")}
        >
          <LuCrown />
          <h4>Your Plans And Rewards</h4>
        </button>
      </div>

      {page === "url" ? (
        <MyUrlSection />
      ) : page === "apiManagement" ? (
        <ApiManagementSection />
      ) : page === "planAndRewards" ? (
        <PlanAndRewardsSection />
      ) : (
        <h1>404</h1>
      )}
    </div>
  );
};
