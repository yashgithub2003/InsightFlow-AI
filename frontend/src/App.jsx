
import { useEffect, useState } from "react";

import MainPage from "./components/MainPage";
import Auth from "./components/Auth";

import api from "./services/api";
import logo from "./assets/insightflow-logo.png";

function App() {
  const [token, setToken] = useState(
    localStorage.getItem("access_token")
  );

  const [customer, setCustomer] = useState(null);
  const [loading, setLoading] = useState(true);

  // Verify JWT when application starts or token changes
  useEffect(() => {
    let active = true;

    const verifyToken = async () => {
      if (!token) {
        setCustomer(null);
        setLoading(false);
        return;
      }

      setLoading(true);

      try {
        const response = await api.get("/me", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        if (active) {
          setCustomer(response.data);
        }
      } catch (error) {
        localStorage.removeItem("access_token");

        if (active) {
          setCustomer(null);
          setToken(null);
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    verifyToken();

    return () => {
      active = false;
    };
  }, [token]);

  // Login
  const handleLogin = (newToken) => {
    localStorage.setItem("access_token", newToken);
    setToken(newToken);
  };

  // Logout
  const handleLogout = () => {
    localStorage.removeItem("access_token");
    setToken(null);
    setCustomer(null);
  };

  // Loading Screen
  if (loading) {
    return (
      <div style={{
        minHeight: "100vh",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        background: "#e5e7eb",
        fontSize: "18px",
        color: "#374151",
      }}>
        Loading InsightFlow AI...
      </div>
    );
  }

  // Login / Register Screen
  if (!token || !customer) {
    return (
      <div style={{
        minHeight: "100vh",
        width: "100%",
        background: "#e5e7eb",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        padding: "24px",
        boxSizing: "border-box",
      }}>

        <div style={{ marginBottom: "25px" }}>
          <img
            src={logo}
            alt="InsightFlow AI"
            style={{
              height: "130px",
              width: "auto",
              objectFit: "contain",
            }}
          />
        </div>

        <Auth onLogin={handleLogin} />

      </div>
    );
  }

  // Authenticated User Portal
  return (
    <div style={{
      minHeight: "100vh",
      width: "100%",
      background: "#e5e7eb",
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      padding: "40px",
      boxSizing: "border-box",
    }}>

      {/* User Header */}
      <div style={{
        width: "100%",
        maxWidth: "1400px",
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        background: "#ffffff",
        padding: "12px 25px",
        borderRadius: "12px",
        marginBottom: "25px",
        boxSizing: "border-box",
        boxShadow: "0 2px 10px rgba(0,0,0,0.05)",
      }}>

        {/* Welcome Section */}
        <div style={{ flex: 1 }}>
          <h3 style={{
            margin: 0,
            fontSize: "17px",
            color: "#111827",
          }}>
            Welcome, {customer.name}
          </h3>

          <p style={{
            margin: "5px 0 0",
            color: "#6b7280",
            fontSize: "13px",
          }}>
            {customer.email}
          </p>
        </div>

        {/* Center Logo */}
        <div style={{
          flex: 1,
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
        }}>
          <img
            src={logo}
            alt="InsightFlow AI"
            style={{
              height: "65px",
              width: "auto",
              objectFit: "contain",
            }}
          />
        </div>

        {/* Logout Button */}
        <div style={{
          flex: 1,
          display: "flex",
          justifyContent: "flex-end",
        }}>
          <button
            onClick={handleLogout}
            style={{
              background: "#dc2626",
              color: "#ffffff",
              border: "none",
              padding: "11px 22px",
              borderRadius: "8px",
              cursor: "pointer",
              fontWeight: "600",
              fontSize: "14px",
            }}
          >
            Logout
          </button>
        </div>

      </div>

      {/* Existing Main Application */}
      <div style={{
        width: "100%",
        maxWidth: "1400px",
      }}>
        <MainPage />
      </div>

    </div>
  );
}

export default App;
