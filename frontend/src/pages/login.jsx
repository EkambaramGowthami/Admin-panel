import React, { useState } from "react";
import { Box, Paper, TextField, Button, Typography, CircularProgress } from "@mui/material";
import axios from "axios";
import { useNavigate } from "react-router-dom";

const BASE_URL = "http://localhost:3000";

export default function Login({ }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const handleLogin = async () => {
    if (!email || !password) {
      setError("All fields are required");
      return;
    }

    try {
      setLoading(true);
      setError("");
      const res = await axios.post(`${BASE_URL}/auth/login`, { email, password });

      localStorage.setItem("token", res.data.token);
      alert("Login successful!");
      navigate("/");
    } catch (err) {
      setError(err.response?.data?.message || "Login failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box
      sx={{
        minHeight: "100vh",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        backgroundColor: "#F0F4F8",
        padding: 2,
      }}
    >
      <Paper
        elevation={6}
        sx={{
          width: 400,
          borderRadius: 3,
          padding: 4,
        }}
      >
        <Typography variant="h4" align="center" gutterBottom>
          Welcome Back
        </Typography>
        <Typography align="center" color="text.secondary" sx={{ mb: 3 }}>
          Login to continue
        </Typography>

        <TextField
          label="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          fullWidth
          variant="outlined"
          margin="normal"
        />

        <TextField
          label="Password"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          fullWidth
          variant="outlined"
          margin="normal"
        />

        {error && (
          <Typography color="error" align="center" sx={{ mt: 1 }}>
            {error}
          </Typography>
        )}

        <Button
          fullWidth
          variant="contained"
          onClick={handleLogin}
          disabled={loading}
          sx={{
            mt: 2,
            backgroundColor: "#007AFF",
            color: "#fff",
            borderRadius: 2,
            "&:hover": { backgroundColor: "#006ae6" },
          }}
        >
          {loading ? <CircularProgress size={24} color="inherit" /> : "Login"}
        </Button>

        <Typography align="center" sx={{ mt: 2 }}>
          Don’t have an account?{" "}
          <Button onClick={() => navigate("/signup")} sx={{ textTransform: "none" }}>
            Sign Up
          </Button>
        </Typography>
      </Paper>
    </Box>
  );
}
