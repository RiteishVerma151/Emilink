import { useState } from "react";
import styles from "./EmailVerificationPage.module.css";
import api from "../../lib/axios.js";
import toast from "react-hot-toast";

export const EmailVerificationPage = () => {
  const [formData, setFormData] = useState({
    email: "",
    token: "",
  });

  const [loading, setLoading] = useState({
    status: false,
    message: "",
  });

  const handleVerifyEmail = async (e) => {
    e.preventDefault();

    setLoading({
      status: true,
      message: "Loading..",
    });
    try {
      const response = await api.post("/auth/verifyEmail", formData);
      console.log(response.data);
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
          : "Email Verification Failed. Please try again.",
      );
    } finally {
      setLoading({
        status: false,
        message: "",
      });
    }
  };

  const isValidEmail = (email) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email.trim());
  };

  const handleResendEmail = async () => {
    if (!formData.email.trim()) {
      return toast.error("Please enter your email address first.");
    }
    if (!isValidEmail(formData.email)) {
      return toast.error("Please enter a valid email address.");
    }
    setLoading({
      status: true,
      message: "Sending Email",
    });
    try {
      const body = {
        email: formData.email,
        type: "EMAIL_VERIFICATION",
      };
      const response = await api.post("/auth/sendValidEmail", body);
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
          : "Failed Please try again.",
      );
    } finally {
      setLoading({
        status: false,
        message: "",
      });
    }
  };

  return (
    <div className={styles.mainCnt}>
      <div className={styles.Cnt}>
        <h1>Verify Your Email</h1>
        <form onSubmit={handleVerifyEmail}>
          <div className={styles.inputCnt}>
            <input
              type="email"
              name="email"
              id="email"
              className={styles.email}
              placeholder=""
              value={formData.email}
              onChange={(e) =>
                setFormData({ ...formData, [e.target.name]: e.target.value })
              }
              required
            />
            <label htmlFor="email">Email</label>
          </div>
          <div className={styles.inputCnt}>
            <input
              type="number"
              name="token"
              id="token"
              className={styles.token}
              placeholder=""
              value={formData.token}
              onChange={(e) =>
                setFormData({ ...formData, [e.target.name]: e.target.value })
              }
              required
            />
            <label htmlFor="token">OTP</label>
          </div>
          <p
            className={styles.resendEmail}
            onClick={loading.status ? undefined : handleResendEmail}
          >
            Resend Email
          </p>
          <button
            type="submit"
            className={styles.verifyBtn}
            disabled={loading.status}
          >
            {loading.status ? loading.message : "Verify"}
          </button>
        </form>
      </div>
    </div>
  );
};
