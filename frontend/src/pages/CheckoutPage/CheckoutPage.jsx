
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router";
import { FaArrowLeft, FaCheckCircle, FaLock } from "react-icons/fa";
import { toast } from "react-hot-toast";
import api from "../../lib/axios.js";
import styles from "./CheckoutPage.module.css";

const CheckoutPage = () => {
  const { planName } = useParams();
  const navigate = useNavigate();

  const [checkout, setCheckout] = useState(null);
  const [loading, setLoading] = useState(true);
  const [paymentLoading, setPaymentLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const getCheckout = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await api.get(
          `/subscription/checkout/${planName}`,
        );

        setCheckout(response.data.checkout);
      } catch (error) {
        setError(
          error.response?.data?.message ||
            "Unable to load checkout details",
        );
      } finally {
        setLoading(false);
      }
    };

    getCheckout();
  }, [planName]);

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "long",
      year: "numeric",
    });
  };

  const loadRazorpay = () => {
    return new Promise((resolve) => {
      if (window.Razorpay) {
        resolve(true);
        return;
      }

      const script = document.createElement("script");

      script.src = "https://checkout.razorpay.com/v1/checkout.js";

      script.onload = () => resolve(true);
      script.onerror = () => resolve(false);

      document.body.appendChild(script);
    });
  };

  const handlePayment = async () => {
    try {
      setPaymentLoading(true);

      const loaded = await loadRazorpay();

      if (!loaded) {
        toast.error("Razorpay SDK failed to load");
        return;
      }

      const orderResponse = await api.post(
        "/subscription/create-order",
        {
          planName: checkout.selectedPlan,
        },
      );

      const order = orderResponse.data.order;

      const options = {
        key: order.keyId,
        amount: order.amount,
        currency: order.currency,
        name: "Emilink",
        description: `${order.plan} Subscription`,
        order_id: order.orderId,

        handler: async function (response) {
          try {
            const verifyResponse = await api.post(
              "/subscription/verify-payment",
              response,
            );

            if (verifyResponse.data.success) {
              toast.success(
                "Subscription activated successfully!",
              );

              navigate("/dashboard");
            }
          } catch (error) {
            toast.error(
              error.response?.data?.message ||
                "Payment verification failed",
            );
          }
        },

        prefill: {
          name: checkout.username,
        },

        theme: {
          color: "#70FCFD",
        },

        modal: {
          ondismiss: function () {
            setPaymentLoading(false);
          },
        },
      };

      const razorpayInstance = new window.Razorpay(options);

      razorpayInstance.on(
        "payment.failed",
        function (response) {
          toast.error(
            response.error.description || "Payment failed",
          );

          setPaymentLoading(false);
        },
      );

      razorpayInstance.open();
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
          "Unable to initiate payment",
      );

      setPaymentLoading(false);
    }
  };

  if (loading) {
    return (
      <div className={styles.centerMessage}>
        Loading checkout details...
      </div>
    );
  }

  if (error) {
    return (
      <div className={styles.centerMessage}>
        <h2>Checkout Failed</h2>
        <p>{error}</p>

        <button onClick={() => navigate(-1)}>
          Go Back
        </button>
      </div>
    );
  }

  if (!checkout) return null;

  return (
    <div className={styles.checkoutPage}>
      <div className={styles.checkoutContainer}>
        <button
          className={styles.backButton}
          onClick={() => navigate(-1)}
        >
          <FaArrowLeft />
          Back to Plans
        </button>

        <div className={styles.header}>
          <span>EMILINK SUBSCRIPTION</span>

          <h1>Complete Your Upgrade</h1>

          <p>
            Review your subscription details before proceeding
            to payment.
          </p>
        </div>

        <div className={styles.checkoutGrid}>
          <div className={styles.leftSection}>
            <div className={styles.planCard}>
              <div className={styles.planTop}>
                <div>
                  <span className={styles.smallLabel}>
                    SELECTED PLAN
                  </span>

                  <h2>{checkout.selectedPlan}</h2>
                </div>

                <FaCheckCircle className={styles.checkIcon} />
              </div>

              <div className={styles.planPrice}>
                <h3>
                  ₹{checkout.planPrice.toLocaleString("en-IN")}
                </h3>

                <span>/ {checkout.durationDays} days</span>
              </div>

              <div className={styles.planDivider}></div>

              <div className={styles.planInfo}>
                <span>Current Plan</span>
                <strong>{checkout.currentPlan}</strong>
              </div>

              <div className={styles.planInfo}>
                <span>New Plan</span>
                <strong>{checkout.selectedPlan}</strong>
              </div>

              <div className={styles.planInfo}>
                <span>Subscription Duration</span>
                <strong>{checkout.durationDays} Days</strong>
              </div>
            </div>

            <div className={styles.dateCard}>
              <h3>Subscription Period</h3>

              <div className={styles.dateInfo}>
                <div className={styles.dateIcon}>
                  <FaCheckCircle />
                </div>

                <div>
                  <span>Start Date</span>

                  <strong>
                    {formatDate(checkout.startDate)}
                  </strong>
                </div>
              </div>

              <div className={styles.dateLine}></div>

              <div className={styles.dateInfo}>
                <div className={styles.dateIcon}>
                  <FaCheckCircle />
                </div>

                <div>
                  <span>Next Expiry Date</span>

                  <strong>
                    {formatDate(checkout.endDate)}
                  </strong>
                </div>
              </div>
            </div>
          </div>

          <div className={styles.rightSection}>
            <div className={styles.summaryCard}>
              <h2>Price Summary</h2>

              <div className={styles.summaryRow}>
                <span>{checkout.selectedPlan} Plan</span>

                <strong>
                  ₹{checkout.planPrice.toFixed(2)}
                </strong>
              </div>

              {checkout.remainingCredit > 0 && (
                <div className={styles.summaryRow}>
                  <span>Remaining Plan Credit</span>

                  <strong className={styles.credit}>
                    -₹{checkout.remainingCredit.toFixed(2)}
                  </strong>
                </div>
              )}

              <div className={styles.summaryDivider}></div>

              <div className={styles.totalRow}>
                <span>Total Payable</span>

                <h2>
                  ₹{checkout.payableAmount.toFixed(2)}
                </h2>
              </div>

              <button
                className={styles.paymentButton}
                onClick={handlePayment}
                disabled={paymentLoading}
              >
                {paymentLoading
                  ? "Please wait..."
                  : "Proceed to Payment"}
              </button>

              <div className={styles.secureText}>
                <FaLock />
                <span>Secure payment processing</span>
              </div>
            </div>

            <div className={styles.noticeCard}>
              <h4>Important Information</h4>

              <p>
                Your subscription will be activated only after
                successful payment verification.
              </p>

              <p>
                Your next expiry date will be{" "}
                <strong>
                  {formatDate(checkout.endDate)}
                </strong>.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CheckoutPage;
