import {
  FaArrowRightLong,
  FaCode,
  FaLink,
  FaLock,
  FaPaperPlane,
} from "react-icons/fa6";
import styles from "../HomePage/HomePage.module.css";
import { BsGraphUpArrow } from "react-icons/bs";
import { FaMagic, FaShieldAlt } from "react-icons/fa";
import { GrDocumentCsv } from "react-icons/gr";
import { SiGoogleanalytics } from "react-icons/si";
import { GoShieldLock } from "react-icons/go";
import { HomeFeatureCard } from "../../components/HomeFeatureCard/HomeFeatureCard";
import { useState } from "react";
import toast from "react-hot-toast";
import { useAuth } from "../../context/AuthContext";
import { useNavigate } from "react-router";

export const Home = () => {
  const { user } = useAuth();

  const [url, setUrl] = useState("");
  const navigate = useNavigate();

  const handleShortUrl = () => {
    if (!user) {
      return navigate("/auth");
    }
    if (!url) {
      return toast.error("Invalid Url!");
    }

    try {
      const validUrl = new URL(url);

      return navigate(`/link/create?url=${validUrl}`)

    // eslint-disable-next-line no-unused-vars
    } catch (error) {
      return toast.error(`Invalid Url!`);
    }
  };

  return (
    <main className={styles.homeCnt}>
      <section className={styles.hero}>
        <div className={styles.heroLeft}>
          <div className={styles.headings}>
            <h1>Shorten URLs.</h1>
            <h1>
              Share <span>Smarter.</span>
            </h1>
          </div>
          <p>
            Emilink is a modern URL shortener with powerful analytics, custom
            links, and enterprise-grade reliability
          </p>
          <div>
            <button className={styles.GetStartedBtn} onClick={()=>navigate("/link/create")}>
              Get Started Free <FaArrowRightLong />
            </button>
          </div>
          <div className={styles.heroFeaturesCnt}>
            <div className={styles.heroFeature}>
              <div className={styles.heroFeatureLogo}>
                <FaShieldAlt />
              </div>
              <div className={styles.heroFeatureContent}>
                <h4>Secure & Reliable</h4>
                <p>Your Links, always safe</p>
              </div>
            </div>
            <div className={styles.heroFeature}>
              <div className={styles.heroFeatureLogo}>
                <BsGraphUpArrow />
              </div>
              <div className={styles.heroFeatureContent}>
                <h4>Powerful Analytics</h4>
                <p>Track, Analyse, Grow</p>
              </div>
            </div>
          </div>
        </div>
        <div className={styles.heroRight}>
          <img
            src="/assets/homePage_hero.png"
            alt="analytics Image"
            className={styles.heroImg}
          />
        </div>
      </section>
      <section className={styles.shortUrlSection}>
        <div className={styles.headingsShortUrl}>
          <h1>Shorten your long URL in seconds</h1>
          <p>simple,fast and powerful. Get your shortlink now.</p>
        </div>
        <div className={styles.inputCnt}>
          <input
            type="url"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            required
            placeholder="https://example.com/very-long-url"
          />
          <button
            onClick={handleShortUrl}
            className={styles.shortenBtn}
            type="submit"
          >
            Shorten
          </button>
        </div>
        <ul className={styles.shortUrlFeatures}>
          <li>
            <FaLink color="#6af0ff" /> Custom short links
          </li>
          <li>
            <FaLock color="#6af0ff" /> Password Protection
          </li>
          <li>
            <GrDocumentCsv color="#6af0ff" /> CSV Export
          </li>
          <li>
            <SiGoogleanalytics color="#6af0ff" /> Detailed Analytics
          </li>
        </ul>
      </section>
      <section className={styles.featuresSection}>
        <div className={styles.featuresHeading}>
          <p>Features</p>
          <br />
          <h2>Everything you need</h2>
          <h2>
            to manage <span>your links</span>
          </h2>
        </div>
        <div className={styles.outerFeaturesCnt}>
          <HomeFeatureCard
            icon={<FaLink color="#9d00ff" />}
            bgcolor={"#9d00ff4f"}
            title={"Custom Short Links"}
            content={
              "Create branded, custom links that are easy to remember and build trust."
            }
          />
          <HomeFeatureCard
            icon={<GoShieldLock color="#00ff73" />}
            bgcolor={"#00ff734f"}
            title={"Password Protection"}
            content={
              "Add a layer of security to your links with password protection."
            }
          />
          <HomeFeatureCard
            icon={<SiGoogleanalytics color="#d4ff00" />}
            bgcolor={"#d4ff004f"}
            title={"Advanced Analytics"}
            content={
              "Track clicks, locations, devices, browsers, and refferers in real time."
            }
          />
          <HomeFeatureCard
            icon={<FaCode color="#009dff" />}
            bgcolor={"#009dff4f"}
            title={"Api Access"}
            content={
              "Integrate Powerful Link Management into your own apps using our API."
            }
          />
        </div>
      </section>
      <section className={styles.stepsSection}>
        <div className={styles.stepsHeadingCnt}>
          <p>How it works</p>
          <h2>It's as easy as 1, 2, 3</h2>
        </div>
        <div className={styles.stepsMainCnt}>
          <div className={styles.stepsCnt}>
            <div className={styles.stepNumber}>1</div>
            <div className={styles.stepIconCnt}>
              <FaLink />
            </div>
            <div className={styles.stepContent}>
              <h3>Paste Your Long Url</h3>
              <p>Add any long url you want.</p>
            </div>
          </div>
          <div className={styles.stepsCnt}>
            <div className={styles.stepNumber}>2</div>
            <div className={styles.connector}></div>
            <div className={styles.stepIconCnt}>
              <FaMagic />
            </div>
            <div className={styles.stepContent}>
              <h3>Customize (optional)</h3>
              <p>Add custom alias password or much more you needed.</p>
            </div>
          </div>
          <div className={styles.stepsCnt}>
            <div className={styles.stepNumber}>3</div>
            <div className={styles.stepIconCnt}>
              <FaPaperPlane />
            </div>
            <div className={styles.stepContent}>
              <h3>Share & Track</h3>
              <p>Share your shortLink and track performance in real time.</p>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
};
