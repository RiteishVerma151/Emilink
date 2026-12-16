import { useEffect, useRef, useState } from "react";
import styles from "./EditUrlPage.module.css";
import gsap from "gsap";
import toast from "react-hot-toast";
import api from "../../lib/axios.js";
import { useParams } from "react-router";

export const EditUrlPage = () => {
  const [isProtected, setIsProtected] = useState(false);
  const protectedRef = useRef(null);
  const [formData, setFormData] = useState({
    originalUrl: "",
    title: "",
    password: "",
    currentPassword: "",
  });
  const [url, setUrl] = useState(null);
  const [isLoading, setIsLoading] = useState(false);

  const { urlId } = useParams();

  const handleEditUrl = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      const payload = {
        originalUrl: formData.originalUrl,
        title: formData.title,
        isProtected: isProtected,
      };

      if (url.isProtected) {
        payload.currentPassword = formData.currentPassword;
      }
      if (isProtected) {
        payload.password = formData.password;
      }

      console.log(payload);

      const response = await api.patch(`/url/${urlId}`, payload);

      console.log(response)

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
    } finally {
      setIsLoading(false);
    }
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

  useEffect(() => {
    const fetchUrlData = async () => {
      setIsLoading(true);
      try {
        const response = await api.get(`/url/${urlId}`);
        const url = response.data.url;
        setUrl(url);
        setFormData({
          originalUrl: url.originalUrl,
          title: url.title,
          password: "",
          currentPassword: "",
        });

        setIsProtected(() => {
          gsap.to(protectedRef.current, {
            x: !url.isProtected ? 0 : 30,
            backgroundColor: !url.isProtected ? "#ff8181" : "#77ff97",
            duration: 0.3,
            ease: "power2.out",
          });
          return url.isProtected;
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
            : "Failed. Please try again.",
        );
      } finally {
        setIsLoading(false);
      }
    };

    fetchUrlData();
  }, [urlId]);

  return (
    <>
      <div className={styles.mainCnt}>
        <div className={styles.parentCnt}>
          <div className={styles.formCnt}>
            <h2>Edit ShortUrl</h2>
            <form onSubmit={handleEditUrl}>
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
                <label htmlFor="password">New Password:</label>
              </div>
              {url?.isProtected ? (
                <div className={styles.inputCnt}>
                  <input
                    type="password"
                    name="currentPassword"
                    id="currentPassword"
                    className={styles.currentPassword}
                    placeholder=""
                    required
                    value={formData.currentPassword}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        [e.target.name]: e.target.value,
                      })
                    }
                  />
                  <label htmlFor="currentPassword">Current Password</label>
                </div>
              ) : (
                ""
              )}
              <button
                type="submit"
                className={styles.EditBtn}
                disabled={isLoading}
              >
                {isLoading ? "Loading..." : "Save"}
              </button>
            </form>
          </div>
        </div>
      </div>
    </>
  );
};
