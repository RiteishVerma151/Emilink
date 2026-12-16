import styles from "./LoginPage.module.css";
import { FcGoogle } from "react-icons/fc";
import { useEffect, useLayoutEffect, useState } from "react";
import gsap from "gsap";
import toast from "react-hot-toast";
import api from "../../lib/axios.js";
import { useAuth } from "../../context/AuthContext.jsx";
import { useNavigate, useSearchParams } from "react-router";

export const AuthPage = () => {
  const [isLoading, setIsLoading] = useState(false);

  const [searchParams] = useSearchParams();

  const referralCode = searchParams.get("referralCode");
  const link = `/auth/register${referralCode ? "?referralCode=" + referralCode : ""}`;

  const [loginFormData, setLoginFormData] = useState({
    identifier: "",
    password: "",
  });

  const [SignupFormData, setSignupFormData] = useState({
    email: "",
    username: "",
    password: "",
    confirmPassword: "",
  });

  const [isDesktop, setIsDesktop] = useState(window.innerWidth > 1023);

  const { setUser } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    const handleResize = () => {
      setIsDesktop(window.innerWidth > 1023);
    };

    window.addEventListener("resize", handleResize);

    return () => {
      window.removeEventListener("resize", handleResize);
    };
  }, []);

  useEffect(() => {
    const error = searchParams.get("error");

    if (error) {
      toast.error(error);
    }
  }, [searchParams]);

  const handleSignupAnimation = () => {
    const tl = gsap.timeline();

    tl.to(`.${styles.LoginFormSection}`, {
      x: -500,
      opacity: 0,
      duration: 0.5,
    });

    if (isDesktop) {
      tl.to(`.${styles.rightContentLogin}`, {
        x: 500,
        opacity: 0,
        duration: 0.2,
        stagger: 0.15,
      });

      tl.to(`.${styles.crossSection}`, {
        duration: 1,
        rotate: -57,
        top: "-5%",
        right: "75%",
      });
    }

    tl.set([`.${styles.LoginFormSection}`, `.${styles.LoginContentSection}`], {
      display: "none",
    });

    tl.set(`.${styles.SignupFormSection}`, {
      display: "flex",
    });

    if (isDesktop) {
      tl.set(`.${styles.SignupContentSection}`, {
        display: "flex",
      });
    }

    tl.fromTo(
      `.${styles.SignupFormSection} `,
      {
        x: 500,
        opacity: 0,
      },
      {
        x: 0,
        opacity: 1,
        duration: 0.5,
      },
    );

    if (isDesktop) {
      tl.fromTo(
        `.${styles.rightContentSignup}`,
        {
          x: -500,
          opacity: 0,
        },
        {
          x: 0,
          opacity: 1,
          duration: 0.5,
          stagger: 0.15,
        },
      );
    }
  };

  const handleLoginAnimation = () => {
    const tl = gsap.timeline();

    tl.to(`.${styles.SignupFormSection}`, {
      x: 500,
      opacity: 0,
      duration: 0.5,
    });

    if (isDesktop) {
      tl.to(`.${styles.rightContentSignup}`, {
        x: -500,
        opacity: 0,
        duration: 0.5,
      });

      tl.to(`.${styles.crossSection}`, {
        rotate: 55,
        scale: 2,
        top: "-6%",
        right: "-74%",
        duration: 1,
      });
    }

    tl.set(
      [`.${styles.SignupFormSection}`, `.${styles.SignupContentSection}`],
      {
        display: "none",
      },
    );

    tl.set(`.${styles.LoginFormSection}`, {
      display: "flex",
    });

    if (isDesktop) {
      tl.set(`.${styles.LoginContentSection}`, {
        display: "flex",
      });
    }

    tl.fromTo(
      `.${styles.LoginFormSection}`,
      {
        x: -500,
        opacity: 0,
      },
      {
        x: 0,
        opacity: 1,
        duration: 0.5,
      },
    );

    if (isDesktop) {
      tl.fromTo(
        `.${styles.rightContentLogin}`,
        {
          x: 500,
          opacity: 0,
        },
        {
          x: 0,
          opacity: 1,
          duration: 0.5,
        },
      );
    }
  };

  const handleLogin = async (e) => {
    e.preventDefault();

    setIsLoading(true);

    let email = "";
    let username = "";

    if (loginFormData.identifier.includes("@")) {
      email = loginFormData.identifier;
    } else {
      username = loginFormData.identifier;
    }

    const finalLoginFormData = {
      password: loginFormData.password,
    };

    if (email) {
      finalLoginFormData.email = email;
    } else {
      finalLoginFormData.username = username;
    }

    try {
      const response = await api.post("/auth/login", finalLoginFormData);

      toast.success(response.data.message);

      const meResponse = await api.get("/auth/me");

      setUser(meResponse.data.user);
      navigate("/");
    } catch (error) {
      const errorMessage = error.response?.data?.message;

      const message = Array.isArray(errorMessage)
        ? errorMessage[0]?.message
        : errorMessage;

      toast.error(
        typeof message === "string" && message.trim()
          ? message
          : "Login failed. Please try again.",
      );
    } finally {
      setIsLoading(false);
    }

    setLoginFormData({
      identifier: "",
      password: "",
    });
  };

  const handleSignup = async (e) => {
    e.preventDefault();

    if (SignupFormData.confirmPassword !== SignupFormData.password) {
      return toast.error("Passwords do not match!");
    }

    setIsLoading(true);

    try {
      const response = await api.post(link, SignupFormData);

      navigate("/verifyEmail");
      toast.success(response.data.message || "Registration successful!");
    } catch (error) {
      const errorMessage = error.response?.data?.message;

      const message = Array.isArray(errorMessage)
        ? errorMessage[0]?.message
        : errorMessage;

      toast.error(
        typeof message === "string" && message.trim()
          ? message
          : "Registration failed. Please try again.",
      );
    } finally {
      setIsLoading(false);
    }

    setSignupFormData({
      email: "",
      username: "",
      password: "",
      confirmPassword: "",
    });
  };

  const handleGoogleLogin = () => {
    const googleURL = new URL("https://emilink.onrender.com/auth/google");

    if (referralCode) {
      googleURL.searchParams.set("referralCode", referralCode);
    }

    window.location.href = googleURL.toString();
  };

  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      const tl = gsap.timeline();

      tl.from(`.${styles.LoginFormSection}`, {
        x: -500,
        opacity: 0,
        duration: 0.5,
      });

      tl.from(`.${styles.rightContentLogin}`, {
        x: 500,
        opacity: 0,
        duration: 0.5,
      });
    });

    return () => ctx.revert();
  }, []);

  return (
    <main className={styles.mainCnt}>
      <div className={styles.Cnt}>
        <div className={styles.crossSection}></div>

        <div className={styles.LoginFormSection}>
          <h1>Login</h1>

          <form className={styles.loginForm} onSubmit={handleLogin}>
            <div className={styles.inputCnt}>
              <input
                type="text"
                name="identifier"
                className={styles.identifier}
                placeholder=""
                id="identifier"
                value={loginFormData.identifier}
                onChange={(e) =>
                  setLoginFormData({
                    ...loginFormData,
                    [e.target.name]: e.target.value,
                  })
                }
                required
              />
              <label htmlFor="identifier">Username / Email</label>
            </div>

            <div className={styles.inputCnt}>
              <input
                type="password"
                name="password"
                className={styles.password}
                placeholder=""
                id="password"
                value={loginFormData.password}
                onChange={(e) =>
                  setLoginFormData({
                    ...loginFormData,
                    [e.target.name]: e.target.value,
                  })
                }
                required
              />
              <label htmlFor="password">Password</label>
            </div>

            <p
              style={{ textAlign: "end", color: "#6af0ff", cursor: "pointer" }}
              onClick={() => navigate("/forgot-password")}
            >
              forgot password
            </p>

            <button className={styles.Loginbtn} disabled={isLoading}>
              {isLoading ? "Loading..." : "Login"}
            </button>

            <div className={styles.oauthLogin}>
              <button
                type="button"
                className={styles.googleLogin}
                onClick={handleGoogleLogin}
                disabled={isLoading}
              >
                <FcGoogle size="28px" />
                <span>Sign in with Google</span>
              </button>
            </div>

            <hr />

            <p>
              Don't Have an account?{" "}
              <span
                onClick={!isLoading ? handleSignupAnimation : undefined}
                style={{ color: "#6af0ff", cursor: "pointer" }}
              >
                Sign Up
              </span>
            </p>
          </form>
        </div>

        <div className={styles.LoginContentSection}>
          <div className={styles.rightContentLogin}>
            <h1>Welcome</h1>
            <h1>Back!</h1>
            <p>Make Links Shorter.</p>
            <p>Make Sharing Smarter.</p>
            <p>- Emilink</p>
          </div>
        </div>

        <div className={styles.SignupFormSection}>
          {!isDesktop ? <h1>Register</h1> : ""}

          <form className={styles.loginForm} onSubmit={handleSignup}>
            <div className={styles.inputCnt}>
              <input
                type="email"
                name="email"
                className={styles.email}
                placeholder=""
                id="email"
                value={SignupFormData.email}
                onChange={(e) =>
                  setSignupFormData({
                    ...SignupFormData,
                    [e.target.name]: e.target.value,
                  })
                }
                required
              />
              <label htmlFor="email">Email</label>
            </div>

            <div className={styles.inputCnt}>
              <input
                type="text"
                name="username"
                className={styles.username}
                placeholder=""
                id="username"
                value={SignupFormData.username}
                onChange={(e) =>
                  setSignupFormData({
                    ...SignupFormData,
                    [e.target.name]: e.target.value,
                  })
                }
                pattern="[a-zA-Z0-9_]+"
                title="Only letters, numbers, and underscores are allowed."
                required
              />
              <label htmlFor="username">Username</label>
            </div>

            <div className={styles.inputCnt}>
              <input
                type="password"
                name="password"
                className={styles.password}
                placeholder=""
                id="password"
                value={SignupFormData.password}
                onChange={(e) =>
                  setSignupFormData({
                    ...SignupFormData,
                    [e.target.name]: e.target.value,
                  })
                }
                required
              />
              <label htmlFor="password">Password</label>
            </div>

            <div className={styles.inputCnt}>
              <input
                type="password"
                name="confirmPassword"
                className={styles.confirmPassword}
                placeholder=""
                id="confirmPassword"
                value={SignupFormData.confirmPassword}
                onChange={(e) =>
                  setSignupFormData({
                    ...SignupFormData,
                    [e.target.name]: e.target.value,
                  })
                }
                required
              />
              <label htmlFor="confirmPassword">Confirm Password</label>
            </div>

            <button className={styles.signupBtn} disabled={isLoading}>
              {isLoading ? "Loading...." : "Sign up"}
            </button>

            <hr />

            <p>
              Do you already have an account?{" "}
              <span
                onClick={!isLoading ? handleLoginAnimation : undefined}
                style={{ color: "#6af0ff", cursor: "pointer" }}
              >
                login
              </span>
            </p>
          </form>
        </div>

        <div className={styles.SignupContentSection}>
          <div className={styles.rightContentSignup}>
            <h1>Welcome!</h1>
            <h3>Register your Account</h3>
            <br />
            <p>Make Links Shorter.</p>
            <p>Make Sharing Smarter.</p>
            <p>- Emilink</p>
          </div>
        </div>
      </div>
    </main>
  );
};
