import { useState } from "react";
import styles from "./PasswordPage.module.css";
import { useParams } from "react-router";
import toast from "react-hot-toast";
import api from "../../lib/axios.js";

export const PasswordPage = () => {
  const { shortCode } = useParams();
  console.log(shortCode);
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handleVerifyPassword = async (e) => {
    e.preventDefault()
    try {
      const payload = {
        shortCode,
        password,
      };
      const response = await api.post("/r/verifyShortUrl", payload);
      if(response.data.success){
        window.location.href = response.data.originalUrl
      }
    } catch (error) {
      console.log(error);

      const errorMessage = error.response?.data?.message;

      const message = Array.isArray(errorMessage)
        ? errorMessage[0]?.message
        : errorMessage;

      toast.error(
        typeof message === "string" && message.trim()
          ? message
          : "failed. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={styles.mainCnt}>
      <div className={styles.Cnt}>
        <h1>Protected Url</h1>
        <form onSubmit={handleVerifyPassword}>
          <div className={styles.inputCnt}>
            <input
              type="password"
              name="password"
              id="password"
              className={styles.token}
              placeholder=""
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
            <label htmlFor="password">password</label>
          </div>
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
