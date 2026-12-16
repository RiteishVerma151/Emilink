import { BrowserRouter, Route, Routes } from "react-router";
import { AuthPage } from "./pages/LoginPage/LoginPage";
import { Home } from "./pages/HomePage/HomePage";
import { Toaster } from "react-hot-toast";
import { ProtectedRoute } from "./components/ProtectedRoute.jsx";
import { EmailVerificationPage } from "./pages/EmailVerificationPage/EmailVerificationPage.jsx";
import { ForgotPasswordPage } from "./pages/ForgotPasswordPage/ForgotPasswordPage.jsx";
import { ResetPasswordPage } from "./pages/ResetPasswordPage/ResetPasswordPage.jsx";
import { CreateUrlPage } from "./pages/CreateUrlPage/CreateUrlPage.jsx";
import { EditUrlPage } from "./pages/EditUrlPage/EditUrlPage.jsx";
import { DashBoardPage } from "./pages/DashBoardPage/DashBoard.jsx";
import ApiDocsPage from "./pages/ApiDocsPage/ApiDocsPage.jsx";
import { AnalyticsPage } from "./pages/AnalyticsPage/AnalyticsPage.jsx";
import { Navbar } from "./components/Navbar/Navbar"
import { PasswordPage } from "./pages/PasswordPage/PasswordPage.jsx";
import CheckoutPage from "./pages/CheckoutPage/CheckoutPage.jsx";
import { ParticlesBackground } from "./components/ParticlesBackground/ParticlesBackground.jsx";
import { NotFound } from "./pages/NotFoundPage/NotFound.jsx";

export const App = () => {
  return (
    <>
      <BrowserRouter>
      <ParticlesBackground />
        <Navbar/>
        <Routes>
          <Route element={<ProtectedRoute />}>
            <Route path="/link/create" element={<CreateUrlPage />} />
            <Route path="/link/edit/:urlId" element={<EditUrlPage />} />
            <Route path="/dashboard" element={<DashBoardPage />} />
            <Route path="/api/docs" element={<ApiDocsPage />} />
            <Route path="/analytics/:urlId" element={<AnalyticsPage />} />
            <Route path="/checkout/:planName" element={<CheckoutPage />} />
          </Route>
          <Route path="/" element={<Home />} />
          <Route path="/auth" element={<AuthPage />} />
          <Route path="/verifyEmail" element={<EmailVerificationPage />} />
          <Route path="/forgot-password" element={<ForgotPasswordPage />} />
          <Route path="/reset-password" element={<ResetPasswordPage />} />
          <Route path="/password/:shortCode" element={<PasswordPage/>} />


          <Route path="*" element={<NotFound/>} />
        </Routes>
      </BrowserRouter>

      <Toaster
        position="top-right"
        toastOptions={{
          duration: 3000,
          style: {
            background: "#081923",
            color: "#6af0ff",
            border: "1px solid #6af0ff",
          },
        }}
      />
    </>
  );
};
