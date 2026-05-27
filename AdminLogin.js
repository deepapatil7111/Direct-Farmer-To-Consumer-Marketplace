import React, { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

export default function AdminLogin() {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const loginAdmin = async (e) => {
    e.preventDefault();

    try {
      setLoading(true);

      console.log("Sending Admin Login Request...");

      const res = await axios.post(
        "http://127.0.0.1:5000/api/admin/login",
        {
          email: email.trim(),
          password: password.trim(),
        }
      );

      console.log("ADMIN RESPONSE:", res.data);

      // SAVE TOKEN
      localStorage.setItem("adminToken", res.data.token);

      // SAVE ROLE
      localStorage.setItem("role", "admin");

      alert("✅ Admin Login Successful");

      // REDIRECT
      navigate("/admin/dashboard");

    } catch (err) {
      console.log("LOGIN ERROR:", err);

      if (err.response) {
        alert(err.response.data.message);
      } else {
        alert("Backend not running");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      style={{
        width: "100%",
        height: "100vh",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        background: "#f5f5f5",
      }}
    >
      <form
        onSubmit={loginAdmin}
        style={{
          background: "white",
          padding: "30px",
          borderRadius: "10px",
          width: "350px",
          boxShadow: "0px 0px 10px rgba(0,0,0,0.1)",
        }}
      >
        <h2 style={{ textAlign: "center" }}>
          Admin Login
        </h2>

        <input
          type="email"
          placeholder="Admin Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          style={{
            width: "100%",
            padding: "10px",
            marginTop: "20px",
          }}
          required
        />

        <input
          type="password"
          placeholder="Admin Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          style={{
            width: "100%",
            padding: "10px",
            marginTop: "15px",
          }}
          required
        />

        <button
          type="submit"
          disabled={loading}
          style={{
            width: "100%",
            padding: "12px",
            marginTop: "20px",
            background: "green",
            color: "white",
            border: "none",
            cursor: "pointer",
            fontSize: "16px",
          }}
        >
          {loading ? "Logging in..." : "Login"}
        </button>

        <div style={{ marginTop: "15px", fontSize: "14px" }}>
          <b>Default Admin:</b>
          <br />
          Email: admin123@gmail.com
          <br />
          Password: Deepu123
        </div>
      </form>
    </div>
  );
}