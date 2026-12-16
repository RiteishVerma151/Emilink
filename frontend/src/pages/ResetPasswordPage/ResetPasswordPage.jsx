import { useState } from "react";
import styles from "./ResetPasswordPage.module.css";
import { useSearchParams } from "react-router";
import toast from "react-hot-toast";
import api from "../../lib/axios.js";
import { NotFound } from "../NotFoundPage/NotFound.jsx";

export const ResetPasswordPage = () => {
  const [searchParams] = useSearchParams();

  const email = searchParams.get("email");
  const token = searchParams.get("token");

  console.log(email, token);

  const [formData, setFormData] = useState({
    password: "",
    confirmPassword: "",
  });

  const [isLoading, setIsLoading] = useState(false);

  const handleResetPassword = async (e) => {
    e.preventDefault();
    if (formData.password.trim() !== formData.confirmPassword.trim()) {
      return toast.error("Passwords do not matched");
    }
    setIsLoading(true);
    try {
      const response = await api.post("/auth/resetPassword",{
        email,
        token,
        password : formData.password,
        confirmPassword:formData.confirmPassword
      });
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
          : "Unable to reset your password. Please try again.",
      );
    } finally {
      setIsLoading(false);
    }
  };

  if (!email || !token) {
    return <NotFound/>;
  }

  return (
    <div className={styles.mainCnt}>
      <div className={styles.Cnt}>
        <h1>Reset Your Password</h1>
        <form onSubmit={handleResetPassword}>
          <div className={styles.inputCnt}>
            <input
              type="password"
              name="password"
              id="password"
              className={styles.password}
              placeholder=""
              required
              value={formData.password}
              onChange={(e) =>
                setFormData({ ...formData, [e.target.name]: e.target.value })
              }
            />
            <label htmlFor="password">Password</label>
          </div>
          <div className={styles.inputCnt}>
            <input
              type="password"
              name="confirmPassword"
              id="confirmPassword"
              className={styles.confirmPassword}
              placeholder=""
              required
              value={formData.confirmPassword}
              onChange={(e) =>
                setFormData({ ...formData, [e.target.name]: e.target.value })
              }
            />
            <label htmlFor="confirmPassword">Confirm Password</label>
          </div>
          <p className={styles.resendEmail}>Resend Email</p>
          <button
            type="submit"
            className={styles.verifyBtn}
            disabled={isLoading}
          >
            {isLoading ? "Loading..." : "Submit"}
          </button>
        </form>
      </div>
    </div>
  );
};
