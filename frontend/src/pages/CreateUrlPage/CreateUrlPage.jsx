import { useRef, useState } from "react";
import styles from "./CreateUrlPage.module.css";
import gsap from "gsap";
import toast from "react-hot-toast";
import api from "../../lib/axios.js";
import { useSearchParams } from "react-router";

export const CreateUrlPage = () => {
  const [isCustomUrl, setIsCustomUrl] = useState(false);
  const [isProtected, setIsProtected] = useState(false);
  const customToggleRef = useRef(null);
  const protectedRef = useRef(null);
  const [searchParams] = useSearchParams();

  const [formData, setFormData] = useState({
    originalUrl: searchParams.get("url") || "",
    title: "",
    shortCode: "",
    password: "",
  });
  const [isLoading, setIsLoading] = useState(false);

  const handleCreateUrl = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      const payload = {
        originalUrl: formData.originalUrl,
        title: formData.title,
        isProtected: isProtected,
        isCustom:isCustomUrl,
      };

      if (isCustomUrl) {
        payload.shortCode = formData.shortCode;
      }

      if (isProtected) {
        payload.password = formData.password;
      }

      console.log(payload);

      const response = await api.post("/url", payload);

      toast.success(response.data.message);
      setFormData({
        originalUrl: "",
        title: "",
        shortCode: "",
        password: "",
      });
    } catch (error) {
      console.log(error);
      const errorMessage = error.response?.data?.message;

      const message = Array.isArray(errorMessage)
        ? errorMessage[0]?.message
        : errorMessage;

      toast.error(
        typeof message === "string" && message.trim()
          ? message
          : "Url creation failed. Please try again.",
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleCustomUrlToggle = () => {
    setIsCustomUrl((prev) => {
      gsap.to(customToggleRef.current, {
        x: prev ? 0 : 30,
        backgroundColor: prev ? "#ff8181" : "#77ff97",
        duration: 0.3,
        ease: "power2.out",
      });
      return !prev;
    });
  };

  const handleProtectedUrlToggle = () => {
    setIsProtected((prev) => {
      gsap.to(protectedRef.current, {
        x: prev ? 0 : 30,
        backgroundColor: prev ? "#ff8181" : "#77ff97",
        duration: 0.3,
        ease: "power2.out",
      });
      return !prev;
    });
  };

  return (
    <>
      <div className={styles.mainCnt}>
        <div className={styles.parentCnt}>
          <div className={styles.formCnt}>
            <h2>Create ShortUrl</h2>
            <form onSubmit={handleCreateUrl}>
              <div className={styles.inputCnt}>
                <input
                  type="url"
                  name="originalUrl"
                  id="originalUrl"
                  className={styles.originalUrl}
                  placeholder=""
                  required
                  value={formData.originalUrl}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      [e.target.name]: e.target.value,
                    })
                  }
                />
                <label htmlFor="originalUrl">Url</label>
              </div>
              <div className={styles.inputCnt}>
                <input
                  type="text"
                  name="title"
                  id="title"
                  className={styles.title}
                  placeholder=""
                  required
                  value={formData.title}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      [e.target.name]: e.target.value,
                    })
                  }
                />
                <label htmlFor="title">Title</label>
              </div>
              <div className={styles.toggleInputCnt}>
                <p>Custom ShortCode:</p>
                <div
                  className={styles.toggleBtn}
                  onClick={handleCustomUrlToggle}
                >
                  <div
                    className={styles.innerCircle}
                    ref={customToggleRef}
                  ></div>
                </div>
              </div>
              <div
                className={styles.inputCnt}
                style={{
                  display: isCustomUrl ? "flex" : "none",
                }}
              >
                <input
                  type="text"
                  name="shortCode"
                  id="shortCode"
                  className={styles.shortCode}
                  placeholder=""
                  disabled={!isCustomUrl}
                  style={{ border: !isCustomUrl ? "none" : "" }}
                  required={isCustomUrl}
                  value={formData.shortCode}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      [e.target.name]: e.target.value,
                    })
                  }
                />
                <label htmlFor="shortCode">shortCode</label>
              </div>
              <div className={styles.toggleInputCnt}>
                <p>Protected Url:</p>
                <div
                  className={styles.toggleBtn}
                  onClick={handleProtectedUrlToggle}
                >
                  <div className={styles.innerCircle} ref={protectedRef}></div>
                </div>
              </div>
              <div
                className={styles.inputCnt}
                style={{ display: isProtected ? "flex" : "none" }}
              >
                <input
                  type="text"
                  name="password"
                  id="password"
                  className={styles.password}
                  placeholder=""
                  disabled={!isProtected}
                  value={formData.password}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      [e.target.name]: e.target.value,
                    })
                  }
                  required={isProtected}
                />
                <label htmlFor="password">Password</label>
              </div>
              <button
                type="submit"
                className={styles.createBtn}
                disabled={isLoading}
              >
                {isLoading ? "Loading..." : "Create"}
              </button>
            </form>
          </div>
        </div>
      </div>
    </>
  );
};
