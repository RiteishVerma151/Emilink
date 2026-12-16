import { FaArrowLeft, FaHouse } from "react-icons/fa6";
import { useNavigate } from "react-router";
import styles from "./NotFound.module.css";

export const NotFound = () => {
  const navigate = useNavigate();

  return (
    <main className={styles.notFoundCnt}>
      <div className={styles.content}>
        <div className={styles.errorCode}>
          4<span>0</span>4
        </div>

        <div className={styles.errorTag}>PAGE NOT FOUND</div>

        <h1>Oops! Lost your link?</h1>

        <p>
          The page you're looking for doesn't exist, has been moved, or the link
          might be broken.
        </p>

        <div className={styles.buttons}>
          <button className={styles.homeBtn} onClick={() => navigate("/")}>
            <FaHouse />
            Back to Home
          </button>

          <button className={styles.backBtn} onClick={() => navigate(-1)}>
            <FaArrowLeft />
            Go Back
          </button>
        </div>

        <div className={styles.footerText}>
          <span>EMILINK</span> · Your Links, Engineered Better.
        </div>
      </div>
    </main>
  );
};
