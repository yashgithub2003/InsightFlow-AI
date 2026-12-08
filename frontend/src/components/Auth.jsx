
import { useState } from "react";
import api from "../services/api";

function Auth({ onLogin, logo }) {
  const [isLogin, setIsLogin] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
  });

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setLoading(true);
    setError("");
    setSuccess("");

    try {
      if (isLogin) {
        const response = await api.post("/login", {
          email: form.email,
          password: form.password,
        });

        onLogin(response.data.access_token);
      } else {
        await api.post("/register", form);

        setSuccess("Account created successfully! Please login.");

        setForm({
          name: "",
          email: form.email,
          password: "",
        });

        setIsLogin(true);
      }
    } catch (err) {
      setError(
        err.response?.data?.detail || "Something went wrong"
      );
    } finally {
      setLoading(false);
    }
  };

  const styles = {
    container: {
      width: "100%",
      maxWidth: "420px",
      background: "#ffffff",
      padding: "35px",
      borderRadius: "16px",
      boxShadow: "0 15px 45px rgba(0,0,0,0.10)",
      boxSizing: "border-box",
    },
    heading: {
      textAlign: "center",
      color: "#111827",
      fontSize: "25px",
      fontWeight: "700",
      marginBottom: "8px",
    },
    subtitle: {
      textAlign: "center",
      color: "#6b7280",
      marginBottom: "25px",
      fontSize: "14px",
    },
    tabs: {
      display: "flex",
      background: "#f3f4f6",
      padding: "5px",
      borderRadius: "8px",
      marginBottom: "25px",
    },
    tab: {
      flex: 1,
      padding: "11px",
      border: "none",
      borderRadius: "6px",
      cursor: "pointer",
      fontWeight: "600",
      fontSize: "14px",
    },
    input: {
      width: "100%",
      padding: "13px",
      border: "1px solid #d1d5db",
      borderRadius: "8px",
      marginTop: "7px",
      marginBottom: "18px",
      boxSizing: "border-box",
      outline: "none",
      fontSize: "14px",
    },
    label: {
      fontSize: "13px",
      fontWeight: "600",
      color: "#374151",
    },
    submit: {
      width: "100%",
      padding: "14px",
      background: "#2563eb",
      color: "white",
      border: "none",
      borderRadius: "8px",
      fontSize: "15px",
      fontWeight: "600",
      cursor: "pointer",
      marginTop: "5px",
    },
  };

  return (
    <div style={styles.container}>

      {logo && (
        <div style={{ textAlign: "center", marginBottom: "15px" }}>
          <img
            src={logo}
            alt="InsightFlow AI"
            style={{ height: "65px", objectFit: "contain" }}
          />
        </div>
      )}

      <h2 style={styles.heading}>
        {isLogin ? "Welcome Back!" : "Create Account"}
      </h2>

      <p style={styles.subtitle}>
        {isLogin
          ? "Login to access your InsightFlow workspace"
          : "Register to get started with InsightFlow AI"}
      </p>

      <div style={styles.tabs}>
        <button
          type="button"
          onClick={() => {
            setIsLogin(true);
            setError("");
            setSuccess("");
          }}
          style={{
            ...styles.tab,
            background: isLogin ? "#ffffff" : "transparent",
            color: isLogin ? "#2563eb" : "#6b7280",
          }}
        >
          Login
        </button>

        <button
          type="button"
          onClick={() => {
            setIsLogin(false);
            setError("");
            setSuccess("");
          }}
          style={{
            ...styles.tab,
            background: !isLogin ? "#ffffff" : "transparent",
            color: !isLogin ? "#2563eb" : "#6b7280",
          }}
        >
          Register
        </button>
      </div>

      <form onSubmit={handleSubmit}>

        {!isLogin && (
          <>
            <label style={styles.label}>Full Name</label>
            <input
              style={styles.input}
              type="text"
              name="name"
              placeholder="Enter your name"
              value={form.name}
              onChange={handleChange}
              required
            />
          </>
        )}

        <label style={styles.label}>Email Address</label>
        <input
          style={styles.input}
          type="email"
          name="email"
          placeholder="Enter your email"
          value={form.email}
          onChange={handleChange}
          required
        />

        <label style={styles.label}>Password</label>
        <input
          style={styles.input}
          type="password"
          name="password"
          placeholder="Enter your password"
          value={form.password}
          onChange={handleChange}
          required
        />

        {error && (
          <p style={{
            color: "#dc2626",
            background: "#fef2f2",
            padding: "10px",
            borderRadius: "6px",
            fontSize: "13px",
          }}>
            {error}
          </p>
        )}

        {success && (
          <p style={{
            color: "#15803d",
            background: "#f0fdf4",
            padding: "10px",
            borderRadius: "6px",
            fontSize: "13px",
          }}>
            {success}
          </p>
        )}

        <button
          type="submit"
          disabled={loading}
          style={{
            ...styles.submit,
            opacity: loading ? 0.6 : 1,
          }}
        >
          {loading
            ? "Please wait..."
            : isLogin
            ? "Login to Account"
            : "Create Account"}
        </button>

      </form>

      <p style={{
        textAlign: "center",
        fontSize: "13px",
        color: "#6b7280",
        marginTop: "22px",
      }}>
        {isLogin
          ? "Don't have an account? "
          : "Already have an account? "}

        <span
          onClick={() => {
            setIsLogin(!isLogin);
            setError("");
            setSuccess("");
          }}
          style={{
            color: "#2563eb",
            fontWeight: "600",
            cursor: "pointer",
          }}
        >
          {isLogin ? "Register" : "Login"}
        </span>
      </p>

    </div>
  );
}

export default Auth;
