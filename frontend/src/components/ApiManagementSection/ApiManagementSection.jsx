import styles from "./ApiManagementSection.module.css";
import { FiKey } from "react-icons/fi";
import { MdDelete } from "react-icons/md";
import { RiAiGenerate } from "react-icons/ri";
import { PiLightningFill } from "react-icons/pi";
import { useEffect, useRef, useState } from "react";
import api from "../../lib/axios.js";
import toast from "react-hot-toast";
import { useAuth } from "../../context/AuthContext.jsx";

export const ApiManagementSection = () => {
  const [loading, setLoading] = useState(true);
  const [apiKeys, setApiKeys] = useState([]);
  const [currentPlan, setCurrentPlan] = useState(null);
  const [generatedKey, setGeneratedKey] = useState(null);

  const titleRef = useRef(null);

  const { user, isAuthLoading } = useAuth();

  const apiRequests = user?.usage?.apiRequests ?? 0;

  const maxApiRequests =
    currentPlan?.monthlyLimits?.maxApiRequests ?? 0;

  const fillPercent =
    maxApiRequests > 0
      ? (apiRequests / maxApiRequests) * 100
      : 0;

  const handleApiKeyGenerate = async (title) => {
    const payload = {
      name: title,
    };

    try {
      setLoading(true);

      const response = await api.post("/apiKey", payload);

      setApiKeys((prev) => [...prev, response.data.apiKey]);

      setGeneratedKey(response.data.apiKey.key);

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
          : "API key creation failed. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (apiKey) => {
    try {
      const response = await api.delete(
        `/apiKey/${apiKey._id}`,
      );

      setApiKeys((prev) =>
        prev.filter((key) => key._id !== apiKey._id),
      );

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
    if (isAuthLoading || !user) {
      return;
    }

    const fetchData = async () => {
      setLoading(true);

      try {
        const [apiKeysResponse, plansResponse] =
          await Promise.all([
            api.get("/apiKey"),
            api.get("/plans"),
          ]);

        setApiKeys(apiKeysResponse.data.apiKeys);

        const plan =
          plansResponse.data.plans[user.subscription?.plan];

        setCurrentPlan(plan ?? null);
      } catch (error) {
        console.log(error);

        const errorMessage = error.response?.data?.message;

        const message = Array.isArray(errorMessage)
          ? errorMessage[0]?.message
          : errorMessage;

        toast.error(
          typeof message === "string" && message.trim()
            ? message
            : "Failed to fetch API data. Please try again.",
        );
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [user, isAuthLoading]);

  if (isAuthLoading) {
    return <h1>Loading...</h1>;
  }

  if (!user) {
    return null;
  }

  if (loading) {
    return <h1>Loading...</h1>;
  }

  return (
    <>
      <div className={styles.Maincnt}>
        <div className={styles.headingCnt}>
          <div className={styles.headingLeft}>
            <div className={styles.iconCnt}>
              <FiKey size="25px" />
            </div>

            <div className={styles.headingContent}>
              <h2>API Integration Credentials</h2>

              <p>
                Manage developer API keys for programmatic URL shortening.
              </p>
            </div>
          </div>

          <div
            className={styles.headingRight}
            onClick={() =>
              toast((t) => (
                <div className={styles.confirmToast}>
                  <div className={styles.confirmToastHeader}>
                    <p className={styles.confirmToastTitle}>
                      Create API Key
                    </p>

                    <p className={styles.confirmToastSubtitle}>
                      Give your API key a name.
                    </p>
                  </div>

                  <input
                    className={styles.confirmToastInput}
                    type="text"
                    name="title"
                    placeholder="Enter API key title"
                    ref={titleRef}
                  />

                  <div className={styles.confirmToastBtns}>
                    <button
                      className={styles.confirmToastCreateBtn}
                      onClick={() => {
                        const title =
                          titleRef.current?.value.trim();

                        if (!title) {
                          toast.error(
                            "Please enter API key title",
                          );
                          return;
                        }

                        toast.dismiss(t.id);
                        handleApiKeyGenerate(title);
                      }}
                    >
                      Create
                    </button>

                    <button
                      className={styles.confirmToastCancelBtn}
                      onClick={() => toast.dismiss(t.id)}
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              ))
            }
          >
            <RiAiGenerate />
            <p>Generate Api Key</p>
          </div>
        </div>

        <div className={styles.keysCnt}>
          <h2>Your Api Keys</h2>

          {apiKeys.map((apikey) => (
            <div
              className={styles.apiKeys}
              key={apikey._id}
            >
              <p>{apikey.name}</p>

              <div
                className={styles.deleteIcon}
                onClick={() =>
                  toast((t) => (
                    <div className={styles.confirmToast}>
                      <p>
                        Are you sure you want to delete this ApiKey?
                      </p>

                      <div className={styles.confirmToastBtns}>
                        <button
                          className={
                            styles.confirmToastDeleteBtn
                          }
                          onClick={() => {
                            toast.dismiss(t.id);
                            handleDelete(apikey);
                          }}
                        >
                          Yes
                        </button>

                        <button
                          className={styles.confirmToastNoBtn}
                          onClick={() => toast.dismiss(t.id)}
                        >
                          No
                        </button>
                      </div>
                    </div>
                  ))
                }
              >
                <MdDelete
                  size="20px"
                  color="#ff6d6d"
                />
              </div>
            </div>
          ))}
        </div>

        <div className={styles.ApiQuotaSection}>
          <div className={styles.quotaHeading}>
            <div className={styles.quotaLeft}>
              <PiLightningFill color="#6af0ff" />
              <p>Monthly API Quota</p>
            </div>

            <div className={styles.quotaRight}>
              <p>
                <span>{apiRequests}</span> / {maxApiRequests}
              </p>
            </div>
          </div>

          <div className={styles.rangeOuterDiv}>
            <div
              className={styles.fill}
              style={{
                width: `${Math.min(fillPercent, 100)}%`,
              }}
            />
          </div>

          <p className={styles.quotaPara}>
            Rate limits automatically refresh at the start of your
            billing cycle.
          </p>
        </div>
      </div>

      {generatedKey && (
        <div className={styles.modalOverlay}>
          <div className={styles.keyModal}>
            <h2>API Key Generated!</h2>

            <h3>Save your API key</h3>

            <p>
              Your API key will only be displayed once. For your
              security and privacy, we don't store the original key
              in a readable format.
            </p>

            <div className={styles.generatedKey}>
              <span>{generatedKey}</span>

              <button
                onClick={() => {
                  navigator.clipboard.writeText(generatedKey);
                  toast.success("API Key copied!");
                }}
              >
                Copy
              </button>
            </div>

            <p>
              Make sure you save this key somewhere safe. Once you
              close this popup, you won't be able to view it again.
            </p>

            <button
              onClick={() => setGeneratedKey(null)}
            >
              I've saved my API key
            </button>
          </div>
        </div>
      )}
    </>
  );
};