import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import { GoogleOAuthProvider } from "@react-oauth/google";
import { MotionConfig } from "motion/react";
import "lenis/dist/lenis.css";
import SmoothScroll from "./components/motion/SmoothScroll";
import { ToastProvider } from "./context/ToastContext";
import { AuthProvider } from "./context/AuthContext";
import { ActivityProvider } from "./context/ActivityContext";
import App from "./App";
import "./index.css";

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <MotionConfig reducedMotion="user">
      <GoogleOAuthProvider clientId={import.meta.env.VITE_GOOGLE_CLIENT_ID || ""}>
        <BrowserRouter>
          <SmoothScroll>
            <ToastProvider>
              <AuthProvider>
                <ActivityProvider>
                  <App />
                </ActivityProvider>
              </AuthProvider>
            </ToastProvider>
          </SmoothScroll>
        </BrowserRouter>
      </GoogleOAuthProvider>
    </MotionConfig>
  </React.StrictMode>
);