import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  withCredentials: true,
});

let isRefreshing = false;
let failedQueue = [];

const processQueue = (error) => {
  failedQueue.forEach((promise) => {
    if (error) {
      promise.reject(error);
    } else {
      promise.resolve();
    }
  });

  failedQueue = [];
};

api.interceptors.response.use(
  (response) => response,

  async (error) => {
    const originalRequest = error.config;

    if (error.response?.status !== 401 || !originalRequest) {
      return Promise.reject(error);
    }

    // Refresh request khud dobara retry nahi hogi.
    if (originalRequest.url?.includes("/auth/verifyRefreshToken")) {
      return Promise.reject(error);
    }

    // Ek hi original request ko repeatedly retry hone se roko.
    if (originalRequest._retry) {
      return Promise.reject(error);
    }

    // Agar refresh already chal raha hai, queue mein wait karo.
    if (isRefreshing) {
      return new Promise((resolve, reject) => {
        failedQueue.push({ resolve, reject });
      }).then(() => {
        return api(originalRequest);
      });
    }

    originalRequest._retry = true;
    isRefreshing = true;

    try {
      // Sirf pehli failed request refresh call karegi.
      await api.post("/auth/verifyRefreshToken");

      // Refresh successful: queued requests ko release karo.
      processQueue(null);

      // Pehli original request bhi retry karo.
      return await api(originalRequest);
    } catch (refreshError) {
      // Refresh fail: queued requests ko reject karo.
      processQueue(refreshError);

      return Promise.reject(refreshError);
    } finally {
      isRefreshing = false;
    }
  }
);

export default api;