import {
  FiBarChart2,
  FiCode,
  FiFileText,
  FiKey,
  FiLink,
  FiLock,
} from "react-icons/fi";
import styles from "./ApiDocsPage.module.css";

const ApiDocsPage = () => {
  return (
    <div className={styles.page}>
      <aside className={styles.sidebar}>
        <div className={styles.brand}>Emilink</div>

        <div className={styles.sidebarLabel}>API DOCUMENTATION</div>

        <a href="#overview">
          <FiFileText />
          Overview
        </a>

        <a href="#authentication">
          <FiKey />
          Authentication
        </a>

        <div className={styles.sidebarLabel}>URLS</div>

        <a href="#create-url">
          <FiLink />
          Create URL
        </a>

        <a href="#get-urls">
          <FiLink />
          Get URLs
        </a>

        <a href="#get-url">
          <FiLink />
          Get URL
        </a>

        <a href="#update-url">
          <FiLink />
          Update URL
        </a>

        <a href="#delete-url">
          <FiLink />
          Delete URL
        </a>

        <div className={styles.sidebarLabel}>ANALYTICS</div>

        <a href="#analytics">
          <FiBarChart2 />
          Get Analytics
        </a>

        <a href="#timeseries">
          <FiBarChart2 />
          Time Series
        </a>

        <a href="#csv">
          <FiBarChart2 />
          CSV Export
        </a>
      </aside>

      <main className={styles.content}>
        <section id="overview" className={styles.section}>
          <div className={styles.eyebrow}>EMILINK API</div>

          <h1>API Documentation</h1>

          <p className={styles.intro}>
            Integrate Emilink into your applications and manage your shortened
            URLs programmatically.
          </p>

          <div className={styles.baseUrl}>
            <span>Base URL</span>
            <code>YOUR_API_BASE_URL/api</code>
          </div>
        </section>

        <section id="authentication" className={styles.section}>
          <div className={styles.sectionHeading}>
            <FiLock />
            <div>
              <h2>Authentication</h2>
              <p>Every API request requires a valid API key.</p>
            </div>
          </div>

          <div className={styles.note}>
            <strong>API Key Required</strong>
            <p>
              Send your Emilink API key with every request. The exact header
              name should match the header expected by your API key middleware.
            </p>
          </div>

          <pre className={styles.code}>
            <code>{`fetch("/api/url", {
  headers: {
    "YOUR_API_KEY_HEADER": "YOUR_API_KEY"
  }
});`}</code>
          </pre>
        </section>

        <section id="create-url" className={styles.section}>
          <div className={styles.endpoint}>
            <span className={styles.method}>POST</span>
            <code>/url</code>
          </div>

          <h2>Create Short URL</h2>

          <p>Creates a new shortened URL for the authenticated user.</p>

          <div className={styles.infoRow}>
            <span>Permission</span>
            <strong>CREATE_URL</strong>
          </div>

          <h3>Request Body</h3>

          <pre className={styles.code}>
            <code>{`{
  "originalUrl": "https://example.com",
  "title": "My Website",
  "isCustom": true,
  "shortCode": "my-site",
  "isProtected": false
}`}</code>
          </pre>

          <h3>Protected URL</h3>

          <pre className={styles.code}>
            <code>{`{
  "originalUrl": "https://example.com",
  "title": "Private Link",
  "isProtected": true,
  "password": "myPassword"
}`}</code>
          </pre>

          <h3>Response</h3>

          <pre className={styles.code}>
            <code>{`{
  "success": true,
  "message": "Url created successfully!",
  "url": {
    "_id": "URL_ID",
    "title": "My Website",
    "originalUrl": "https://example.com",
    "shortCode": "my-site",
    "shortUrl": "BASE_URL/r/my-site",
    "isProtected": false
  }
}`}</code>
          </pre>
        </section>

        <section id="get-urls" className={styles.section}>
          <div className={styles.endpoint}>
            <span className={styles.method}>GET</span>
            <code>/url</code>
          </div>

          <h2>Get All URLs</h2>

          <p>Returns all shortened URLs belonging to the authenticated user.</p>

          <h3>Response</h3>

          <pre className={styles.code}>
            <code>{`{
  "success": true,
  "urls": [
    {
      "_id": "URL_ID",
      "title": "My Website",
      "originalUrl": "https://example.com",
      "shortCode": "my-site",
      "shortUrl": "BASE_URL/r/my-site",
      "isProtected": false
    }
  ]
}`}</code>
          </pre>
        </section>

        <section id="get-url" className={styles.section}>
          <div className={styles.endpoint}>
            <span className={styles.method}>GET</span>
            <code>/url/:id</code>
          </div>

          <h2>Get URL</h2>

          <p>Returns a single URL using its URL ID.</p>

          <h3>Example</h3>

          <pre className={styles.code}>
            <code>{`GET /api/url/URL_ID`}</code>
          </pre>

          <h3>Response</h3>

          <pre className={styles.code}>
            <code>{`{
  "success": true,
  "url": {
    "_id": "URL_ID",
    "title": "My Website",
    "originalUrl": "https://example.com",
    "shortCode": "my-site",
    "isProtected": false
  }
}`}</code>
          </pre>
        </section>

        <section id="update-url" className={styles.section}>
          <div className={styles.endpoint}>
            <span className={styles.method}>PATCH</span>
            <code>/url/:urlId</code>
          </div>

          <h2>Update URL</h2>

          <p>Updates an existing URL owned by the authenticated user.</p>

          <div className={styles.infoRow}>
            <span>Permission</span>
            <strong>UPDATE_URL</strong>
          </div>

          <h3>Request Body</h3>

          <pre className={styles.code}>
            <code>{`{
  "title": "Updated Website",
  "originalUrl": "https://example.com/new",
  "isProtected": true,
  "password": "newPassword",
  "currentPassword": "oldPassword"
}`}</code>
          </pre>

          <div className={styles.note}>
            <strong>Password protection</strong>
            <p>
              If an existing protected URL is being updated, the current
              password is required.
            </p>
          </div>
        </section>

        <section id="delete-url" className={styles.section}>
          <div className={styles.endpoint}>
            <span className={styles.method}>DELETE</span>
            <code>/url/:urlId</code>
          </div>

          <h2>Delete URL</h2>

          <p>Permanently deletes a URL belonging to the authenticated user.</p>

          <h3>Example</h3>

          <pre className={styles.code}>
            <code>{`DELETE /api/url/URL_ID`}</code>
          </pre>

          <h3>Response</h3>

          <pre className={styles.code}>
            <code>{`{
  "success": true,
  "message": "Url deleted successfully!"
}`}</code>
          </pre>
        </section>

        <section id="analytics" className={styles.section}>
          <div className={styles.endpoint}>
            <span className={styles.method}>GET</span>
            <code>/analytics/:urlId</code>
          </div>

          <h2>Get Analytics</h2>

          <p>
            Returns analytics data for a shortened URL based on the analytics
            level available in the user's plan.
          </p>

          <div className={styles.infoRow}>
            <span>Permission</span>
            <strong>ANALYTICS_URL</strong>
          </div>

          <h3>Response</h3>

          <pre className={styles.code}>
            <code>{`{
  "success": true,
  "clicks": 125,
  "overview": [],
  "TechData": {},
  "locationData": {}
}`}</code>
          </pre>

          <h3>Analytics Levels</h3>

          <div className={styles.table}>
            <div className={styles.tableHeader}>
              <span>Level</span>
              <span>Available Data</span>
            </div>

            <div className={styles.tableRow}>
              <span>BASIC</span>
              <span>Click time, country</span>
            </div>

            <div className={styles.tableRow}>
              <span>STANDARD</span>
              <span>Country, city, device, browser</span>
            </div>

            <div className={styles.tableRow}>
              <span>PREMIUM</span>
              <span>
                Country, city, region, device, browser, operating system,
                referrer and IP
              </span>
            </div>
          </div>
        </section>

        <section id="timeseries" className={styles.section}>
          <div className={styles.endpoint}>
            <span className={styles.method}>GET</span>
            <code>/analytics/timeSeries/:urlId</code>
          </div>

          <h2>Time Series Analytics</h2>

          <p>
            Returns click data grouped according to the selected time range.
          </p>

          <h3>Available Ranges</h3>

          <div className={styles.rangeList}>
            <span>24h</span>
            <span>7d</span>
            <span>1m</span>
            <span>3m</span>
            <span>6m</span>
            <span>1y</span>
          </div>

          <h3>Example</h3>

          <pre className={styles.code}>
            <code>{`GET /api/analytics/timeSeries/URL_ID?range=7d`}</code>
          </pre>

          <h3>Response</h3>

          <pre className={styles.code}>
            <code>{`{
  "success": true,
  "timeSeries": [
    {
      "_id": "2026-11-10",
      "clicks": 25
    },
    {
      "_id": "2026-11-11",
      "clicks": 31
    }
  ]
}`}</code>
          </pre>
        </section>

        <section id="csv" className={styles.section}>
          <div className={styles.endpoint}>
            <span className={styles.method}>GET</span>
            <code>/analytics/csvExport/:urlId</code>
          </div>

          <h2>Export Analytics CSV</h2>

          <p>Downloads analytics data as a CSV file for the selected URL.</p>

          <div className={styles.infoRow}>
            <span>Permission</span>
            <strong>CSV_EXPORT</strong>
          </div>

          <h3>Example</h3>

          <pre className={styles.code}>
            <code>{`GET /api/analytics/csvExport/URL_ID`}</code>
          </pre>

          <h3>CSV Fields</h3>

          <div className={styles.fieldList}>
            <span>Sr. No.</span>
            <span>Clicked At</span>
            <span>Country</span>
            <span>Region</span>
            <span>City</span>
            <span>Device</span>
            <span>Browser</span>
            <span>Operating System</span>
            <span>Referrer</span>
            <span>IP Address</span>
          </div>

          <div className={styles.note}>
            <strong>Download</strong>
            <p>
              The endpoint returns the response as a CSV attachment using the
              URL short code as part of the filename.
            </p>
          </div>
        </section>

        <footer className={styles.footer}>
          <div className={styles.footerBrand}>
            <FiCode />
            Emilink API
          </div>

          <span>Your Links, Engineered Better.</span>
        </footer>
      </main>
    </div>
  );
};

export default ApiDocsPage;
