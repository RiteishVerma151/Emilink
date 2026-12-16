import { useState } from "react";
import styles from "./ForgotPasswordPage.module.css";
import toast from "react-hot-toast";
import api from "../../lib/axios";

export const ForgotPasswordPage = () => {
  const [email, setEmail] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isEmailSent, setIsEmailSent] = useState(false);

  const handleSendEmail = async (e) => {
    e.preventDefault();

    const body = {
      email: email.trim(),
      type: "RESET_PASSWORD",
    };

    setIsLoading(true);
    try {
      const response = await api.post("/auth/sendValidEmail", body);
      toast.success(response.data.message);
      setIsEmailSent(true);
    } catch (error) {
      console.log(error);
      const errorMessage = error.response?.data?.message;

      const message = Array.isArray(errorMessage)
        ? errorMessage[0]?.message
        : errorMessage;

      toast.error(
        typeof message === "string" && message.trim()
          ? message
          : "Unable to send the email. Please try again.",
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className={styles.mainCnt}>
      <div className={styles.Cnt}>
        <h1>Enter Your Email</h1>
        <form onSubmit={handleSendEmail}>
          <div className={styles.inputCnt}>
            <input
              type="email"
              name="email"
              id="email"
              className={styles.email}
              placeholder=""
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
            <label htmlFor="email">Email</label>
          </div>
          <button
            type="submit"
            className={styles.verifyBtn}
            disabled={isLoading}
          >
            {isLoading
              ? "Sending..."
              : isEmailSent
                ? "Resend Email"
                : "Send Reset Link"}
          </button>
        </form>
      </div>
    </div>
  );
};
