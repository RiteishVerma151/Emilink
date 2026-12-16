import { useEffect, useState } from "react";
import {
  FaCrown,
  FaGift,
  FaUsers,
  FaCheck,
  FaLink,
  FaBolt,
  FaLock,
  FaChartLine,
  FaFileCsv,
  FaCode,
  FaCopy,
  FaArrowRight,
  FaStar,
} from "react-icons/fa";
import { toast } from "react-hot-toast";

import styles from "./PlanAndRewardsSection.module.css";
import api from "../../lib/axios";
import { useAuth } from "../../context/AuthContext";
import { useNavigate } from "react-router";

export const PlanAndRewardsSection = () => {
  const { user } = useAuth();

  const [plans, setPlans] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [redeemedSubscription, setRedeemedSubscription] = useState(null);
  const [redeemedPoints, setRedeemedPoints] = useState(null);
  const [redeemingPlan, setRedeemingPlan] = useState(null);

  const navigate = useNavigate();

  useEffect(() => {
    const fetchPlans = async () => {
      try {
        const response = await api.get("/plans");

        setPlans(response.data.plans);
      } catch (error) {
        console.error(error);

        const errorMessage = error.response?.data?.message;

        const message = Array.isArray(errorMessage)
          ? errorMessage[0]?.message
          : errorMessage;

        toast.error(message || "Failed to load plans");
      } finally {
        setIsLoading(false);
      }
    };

    fetchPlans();
  }, []);

  if (isLoading || !user || !plans) {
    return (
      <div className={styles.mainCnt}>
        <p>Loading...</p>
      </div>
    );
  }

  const currentPlan =
    redeemedSubscription?.plan || user.subscription?.plan || "BASIC";
  const currentPlanDetails = plans[currentPlan];

  const usage = user.usage || {};

  const usedUrls = usage.urlsCreated ?? 0;
  const usedProtectedUrls = usage.protectedUrlsCreated ?? 0;
  const usedCustomUrls = usage.customShortUrlsCreated ?? 0;
  const usedApiRequests = usage.apiRequests ?? 0;

  const maxUrls = currentPlanDetails?.monthlyLimits?.maxUrls ?? 0;

  const maxProtectedUrls =
    currentPlanDetails?.monthlyLimits?.maxProtectedUrls ?? 0;

  const maxCustomShortUrls =
    currentPlanDetails?.monthlyLimits?.maxCustomShortUrls ?? 0;

  const maxApiRequests = currentPlanDetails?.monthlyLimits?.maxApiRequests ?? 0;

  const getPercentage = (used, limit) => {
    if (!limit) return 0;

    return Math.min((used / limit) * 100, 100);
  };

  const urlPercentage = getPercentage(usedUrls, maxUrls);

  const protectedUrlPercentage = getPercentage(
    usedProtectedUrls,
    maxProtectedUrls,
  );

  const customUrlPercentage = getPercentage(usedCustomUrls, maxCustomShortUrls);

  const apiPercentage = getPercentage(usedApiRequests, maxApiRequests);

  const referralPoints = redeemedPoints ?? user.referralPoints ?? 0;

  const verifiedReferrals = Math.floor(referralPoints / 100);

  const referralLink = `http://localhost:5173/auth?referralCode=${
    user.referralCode ?? ""
  }`;

  const standardRedeemPoints = 500;
  const premiumRedeemPoints = 1500;

  const standardRedeemPercentage = Math.min(
    (referralPoints / standardRedeemPoints) * 100,
    100,
  );

  const premiumRedeemPercentage = Math.min(
    (referralPoints / premiumRedeemPoints) * 100,
    100,
  );

  const standardPointsRemaining = Math.max(
    standardRedeemPoints - referralPoints,
    0,
  );

  const premiumPointsRemaining = Math.max(
    premiumRedeemPoints - referralPoints,
    0,
  );

  const handleRedeemPlan = async (planName) => {
    const requiredPoints =
      planName === "STANDARD" ? standardRedeemPoints : premiumRedeemPoints;

    if (currentPlan !== "BASIC") {
      toast.error("Only BASIC plan users can redeem referral points");
      return;
    }

    if (referralPoints < requiredPoints) {
      toast.error(`You need ${requiredPoints} referral points`);
      return;
    }

    try {
      setRedeemingPlan(planName);

      const response = await api.post(`/subscription/redeem/${planName}`);

      setRedeemedSubscription(response.data.subscription);
      setRedeemedPoints(response.data.referralPoints);

      toast.success(response.data.message || "Plan redeemed successfully");
    } catch (error) {
      console.error(error);

      const message = error.response?.data?.message;
      toast.error(message || "Failed to redeem plan");
    } finally {
      setRedeemingPlan(null);
    }
  };

  const getPlanName = (planName) => {
    return planName.charAt(0) + planName.slice(1).toLowerCase();
  };

  const getPlanIcon = (planName) => {
    if (planName === "BASIC") return FaLink;
    if (planName === "STANDARD") return FaBolt;

    return FaCrown;
  };

  const formatNumber = (number) => {
    return number.toLocaleString("en-IN");
  };

  const renderFeatureValue = (planName, feature) => {
    const plan = plans[planName];

    if (feature === "urls") {
      return `${formatNumber(plan.monthlyLimits.maxUrls)} URLs`;
    }

    if (feature === "protected") {
      return `${formatNumber(plan.monthlyLimits.maxProtectedUrls)} URLs`;
    }

    if (feature === "custom") {
      return `${formatNumber(plan.monthlyLimits.maxCustomShortUrls)} URLs`;
    }

    if (feature === "api") {
      return `${formatNumber(plan.monthlyLimits.maxApiRequests)} requests`;
    }

    if (feature === "analytics") {
      return plan.analyticsLevel;
    }

    if (feature === "table") {
      return `${formatNumber(plan.maxAnalyticsTableData)} records`;
    }

    if (feature === "csv") {
      return plan.csvExport.isAllowed ? "Included" : "Not available";
    }

    if (feature === "logs") {
      return plan.csvExport.maxClickLogs === 0
        ? "None"
        : `${formatNumber(plan.csvExport.maxClickLogs)} logs`;
    }

    return "-";
  };

  const handleCopyReferralLink = async () => {
    try {
      await navigator.clipboard.writeText(referralLink);

      toast.success("Referral link copied");
    } catch (error) {
      console.error(error);

      toast.error("Failed to copy referral link");
    }
  };

  return (
    <div className={styles.mainCnt}>
<section className={styles.currentPlanSection}>
        <div className={styles.sectionHeading}>
          <div>
            <span className={styles.eyebrow}>ACCOUNT SUBSCRIPTION</span>

            <h2>Your Current Plan</h2>

            <p>Manage your subscription and track your plan usage.</p>
          </div>

          <div className={styles.currentPlanBadge}>
            <FaCrown />

            <span>{getPlanName(currentPlan)} Plan</span>
          </div>
        </div>

        <div className={styles.currentPlanCard}>
          <div className={styles.currentPlanInfo}>
            <div className={styles.planName}>
              <h3>{getPlanName(currentPlan)}</h3>

              <span className={styles.activeStatus}>
                <span />
                Active
              </span>
            </div>

            <p className={styles.currentPlanPrice}>
              {currentPlanDetails?.price === 0
                ? "Free Forever"
                : `${currentPlanDetails?.price} ${currentPlanDetails?.priceSuffix}`}
            </p>

            <p className={styles.currentPlanDescription}>
              You're currently using the {getPlanName(currentPlan)} Emilink
              plan.
            </p>
          </div>

          <div className={styles.usageGrid}>
<div className={styles.usageItem}>
              <div className={styles.usageTop}>
                <div>
                  <span>Short URLs</span>

                  <strong>
                    {formatNumber(usedUrls)} / {formatNumber(maxUrls)}
                  </strong>
                </div>

                <FaLink />
              </div>

              <div className={styles.progressOuter}>
                <div
                  className={styles.progressFill}
                  style={{
                    width: `${urlPercentage}%`,
                  }}
                />
              </div>

              <div className={styles.usageBottom}>
                <span>{formatNumber(usedUrls)} used</span>

                <span>{formatNumber(maxUrls)} capacity</span>
              </div>
            </div>
<div className={styles.usageItem}>
              <div className={styles.usageTop}>
                <div>
                  <span>Custom Short URLs</span>

                  <strong>
                    {formatNumber(usedCustomUrls)} /{" "}
                    {formatNumber(maxCustomShortUrls)}
                  </strong>
                </div>

                <FaBolt />
              </div>

              <div className={styles.progressOuter}>
                <div
                  className={styles.progressFill}
                  style={{
                    width: `${customUrlPercentage}%`,
                  }}
                />
              </div>

              <div className={styles.usageBottom}>
                <span>{formatNumber(usedCustomUrls)} used</span>

                <span>{formatNumber(maxCustomShortUrls)} capacity</span>
              </div>
            </div>
<div className={styles.usageItem}>
              <div className={styles.usageTop}>
                <div>
                  <span>Protected Short URLs</span>

                  <strong>
                    {formatNumber(usedProtectedUrls)} /{" "}
                    {formatNumber(maxProtectedUrls)}
                  </strong>
                </div>

                <FaLock />
              </div>

              <div className={styles.progressOuter}>
                <div
                  className={styles.progressFill}
                  style={{
                    width: `${protectedUrlPercentage}%`,
                  }}
                />
              </div>

              <div className={styles.usageBottom}>
                <span>{formatNumber(usedProtectedUrls)} used</span>

                <span>{formatNumber(maxProtectedUrls)} capacity</span>
              </div>
            </div>
<div className={styles.usageItem}>
              <div className={styles.usageTop}>
                <div>
                  <span>API Requests</span>

                  <strong>
                    {formatNumber(usedApiRequests)} /{" "}
                    {formatNumber(maxApiRequests)}
                  </strong>
                </div>

                <FaCode />
              </div>

              <div className={styles.progressOuter}>
                <div
                  className={styles.progressFill}
                  style={{
                    width: `${apiPercentage}%`,
                  }}
                />
              </div>

              <div className={styles.usageBottom}>
                <span>{formatNumber(usedApiRequests)} used</span>

                <span>{formatNumber(maxApiRequests)} capacity</span>
              </div>
            </div>
          </div>
        </div>
      </section>
<section className={styles.availablePlansSection}>
        <div className={styles.sectionHeading}>
          <div>
            <span className={styles.eyebrow}>CHOOSE YOUR PLAN</span>

            <h2>Upgrade Your Experience</h2>

            <p>Unlock more power with Emilink premium plans.</p>
          </div>
        </div>

        <div className={styles.plansGrid}>
          {Object.entries(plans).map(([planName, plan]) => {
            const planHierarchy = {
              BASIC: 0,
              STANDARD: 1,
              PREMIUM: 2,
            };

            const isCurrentPlan = currentPlan === planName;

            const isDowngrade =
              planHierarchy[planName] < planHierarchy[currentPlan];

            const isUpgrade =
              planHierarchy[planName] > planHierarchy[currentPlan];

            const PlanIcon = getPlanIcon(planName);

            return (
              <div
                key={planName}
                className={`${styles.planCard} ${
                  isCurrentPlan ? styles.selectedPlan : ""
                } ${planName === "PREMIUM" ? styles.premiumCard : ""}`}
              >
{(planName === "PREMIUM" && currentPlan !== "PREMIUM") && (
                  <div className={styles.popularBadge}>
                    <FaStar />
                    Most Powerful
                  </div>
                )}

                <div className={styles.planCardHeading}>
                  <div className={styles.planIcon}>
                    <PlanIcon />
                  </div>

                  <h3>{getPlanName(planName)}</h3>

                  {isCurrentPlan && (
                    <span className={styles.currentLabel}>CURRENT PLAN</span>
                  )}
                </div>
<div className={styles.planPrice}>
                  <strong>{ plan.price === 0 ? "Free" : `\u20B9${plan.price}`}</strong>

                  {plan.priceSuffix && <span>{plan.priceSuffix}</span>}
                </div>
<p className={styles.planDescription}>{plan.description}</p>

                <div className={styles.planDivider} />

                <div className={styles.featureList}>
<div className={styles.featureItem}>
                    <FaLink className={styles.featureIcon} />

                    <span>Monthly URL Creation</span>

                    <strong>{renderFeatureValue(planName, "urls")}</strong>
                  </div>
<div className={styles.featureItem}>
                    <FaLock className={styles.featureIcon} />

                    <span>Protected URLs</span>

                    <strong>{renderFeatureValue(planName, "protected")}</strong>
                  </div>
<div className={styles.featureItem}>
                    <FaBolt className={styles.featureIcon} />

                    <span>Custom Short URLs</span>

                    <strong>{renderFeatureValue(planName, "custom")}</strong>
                  </div>
<div className={styles.featureItem}>
                    <FaCode className={styles.featureIcon} />

                    <span>Monthly API Requests</span>

                    <strong>{renderFeatureValue(planName, "api")}</strong>
                  </div>
<div className={styles.featureItem}>
                    <FaChartLine className={styles.featureIcon} />

                    <span>Analytics Level</span>

                    <strong>{renderFeatureValue(planName, "analytics")}</strong>
                  </div>
<div className={styles.featureItem}>
                    <FaChartLine className={styles.featureIcon} />

                    <span>Analytics Table Data</span>

                    <strong>{renderFeatureValue(planName, "table")}</strong>
                  </div>
<div className={styles.featureItem}>
                    <FaFileCsv className={styles.featureIcon} />

                    <span>CSV Export</span>

                    <strong>{renderFeatureValue(planName, "csv")}</strong>
                  </div>
<div className={styles.featureItem}>
                    <FaFileCsv className={styles.featureIcon} />

                    <span>Export Click Logs</span>

                    <strong>{renderFeatureValue(planName, "logs")}</strong>
                  </div>
                </div>
{isCurrentPlan ? (
                  <button
                    className={`${styles.planButton} ${styles.disabledButton}`}
                    disabled
                  >
                    Current Plan
                  </button>
                ) : isDowngrade ? (
                  <button
                    className={`${styles.planButton} ${styles.disabledButton}`}
                    disabled
                  >
                    Not Available
                  </button>
                ) : isUpgrade ? (
                  <button
                    className={`${styles.planButton} ${
                      planName === "PREMIUM" ? styles.premiumButton : ""
                    }`}
                    onClick={() => navigate(`/checkout/${planName}`)}
                  >
                    Upgrade Plan
                    <FaArrowRight />
                  </button>
                ) : null}
{planName === "STANDARD" && (
                  <p className={styles.redeemHint}>Or redeem 500 points</p>
                )}

                {planName === "PREMIUM" && (
                  <p className={styles.redeemHint}>Or redeem 1,500 points</p>
                )}
              </div>
            );
          })}
        </div>
      </section>
<section className={styles.referralSection}>
        <div className={styles.sectionHeading}>
          <div>
            <span className={styles.eyebrow}>INVITE & EARN</span>

            <h2>Referral Rewards</h2>

            <p>Invite friends, earn points and unlock premium plans.</p>
          </div>

          <div className={styles.referralIcon}>
            <FaGift />
          </div>
        </div>
<div className={styles.referralOverview}>
          <div className={styles.referralStat}>
            <div className={styles.statIcon}>
              <FaUsers />
            </div>

            <div>
              <p>Verified Referrals</p>

              <h3>{verifiedReferrals}</h3>
            </div>
          </div>

          <div className={styles.referralStat}>
            <div className={styles.statIcon}>
              <FaGift />
            </div>

            <div>
              <p>Available Points</p>

              <h3>{formatNumber(referralPoints)}</h3>
            </div>
          </div>

          <div className={styles.referralStat}>
            <div className={styles.statIcon}>
              <FaStar />
            </div>

            <div>
              <p>Points Per Referral</p>

              <h3>+100</h3>
            </div>
          </div>
        </div>
<div className={styles.referralCodeCard}>
          <div>
            <h3>Your Referral Link</h3>

            <p>Share your referral link with friends to earn reward points.</p>
          </div>

          <div className={styles.codeCopyCnt}>
            <strong>{referralLink}</strong>

            <button onClick={handleCopyReferralLink}>
              <FaCopy />
              Copy
            </button>
          </div>
        </div>
<div className={styles.referralRules}>
          <h3>How it works</h3>

          <div className={styles.stepsGrid}>
            <div className={styles.referralStep}>
              <span>01</span>

              <FaUsers />

              <h4>Invite Friends</h4>

              <p>Share your unique referral link.</p>
            </div>

            <div className={styles.referralStep}>
              <span>02</span>

              <FaCheck />

              <h4>Email Verification</h4>

              <p>Your friend registers and verifies their email.</p>
            </div>

            <div className={styles.referralStep}>
              <span>03</span>

              <FaGift />

              <h4>Earn Points</h4>

              <p>Receive 100 points for every verified referral.</p>
            </div>
          </div>
        </div>
<div className={styles.redemptionSection}>
          <div className={styles.redemptionHeading}>
            <div>
              <h3>Redeem Your Points</h3>

              <p>Use your points to unlock premium subscriptions.</p>
            </div>

            <span>{formatNumber(referralPoints)} Points Available</span>
          </div>

          <div className={styles.redemptionCards}>
<div className={styles.redemptionCard}>
              <div className={styles.redemptionTop}>
                <div>
                  <h4>Standard Plan</h4>

                  <p>{standardRedeemPoints} points required</p>
                </div>

                <FaCrown />
              </div>

              <div className={styles.redemptionProgress}>
                <div className={styles.redemptionProgressTrack}>
                  <div
                    className={styles.redemptionProgressFill}
                    style={{
                      width: `${standardRedeemPercentage}%`,
                    }}
                  />
                </div>

                <span>{Math.round(standardRedeemPercentage)}%</span>
              </div>

              <button
                className={styles.redeemButton}
                disabled={
                  currentPlan !== "BASIC" ||
                  referralPoints < standardRedeemPoints ||
                  redeemingPlan !== null
                }
                onClick={() => handleRedeemPlan("STANDARD")}
              >
                {redeemingPlan === "STANDARD"
                  ? "Processing..."
                  : currentPlan !== "BASIC"
                    ? "BASIC Plan Required"
                    : referralPoints >= standardRedeemPoints
                      ? "Redeem Standard Plan"
                      : `${formatNumber(standardPointsRemaining)} More Points Needed`}
              </button>
            </div>
<div className={styles.redemptionCard}>
              <div className={styles.redemptionTop}>
                <div>
                  <h4>Premium Plan</h4>

                  <p>{premiumRedeemPoints} points required</p>
                </div>

                <FaCrown />
              </div>

              <div className={styles.redemptionProgress}>
                <div className={styles.redemptionProgressTrack}>
                  <div
                    className={styles.redemptionProgressFill}
                    style={{
                      width: `${premiumRedeemPercentage}%`,
                    }}
                  />
                </div>

                <span>{Math.round(premiumRedeemPercentage)}%</span>
              </div>

              <button
                className={styles.redeemButton}
                disabled={
                  currentPlan !== "BASIC" ||
                  referralPoints < premiumRedeemPoints ||
                  redeemingPlan !== null
                }
                onClick={() => handleRedeemPlan("PREMIUM")}
              >
                {redeemingPlan === "PREMIUM"
                  ? "Processing..."
                  : currentPlan !== "BASIC"
                    ? "BASIC Plan Required"
                    : referralPoints >= premiumRedeemPoints
                      ? "Redeem Premium Plan"
                      : `${formatNumber(premiumPointsRemaining)} More Points Needed`}
              </button>
            </div>
          </div>
        </div>

        <p className={styles.referralFooter}>
          <FaBolt />
          Points are credited only after your referred friend's email
          verification is completed. Each referral can earn rewards only once.
        </p>
      </section>
    </div>
  );
};
