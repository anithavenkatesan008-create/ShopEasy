
import React, { useState } from "react";
import API from "../api";
import { useNavigate, Link } from "react-router-dom";

function Login() {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");

    const navigate = useNavigate();

    const handleLogin = async (e) => {
        e.preventDefault();

        try {
            const response = await API.post(
                "/api/auth/login",
                { email, password }
            );

            localStorage.setItem(
                "token",
                response.data.token
            );

            localStorage.setItem(
                "user",
                JSON.stringify(response.data.user)
            );

            alert("Login Successful!");

            navigate("/");

        } catch (error) {
            console.error("Login Error:", error);

            if (error.response) {
                alert(
                    "Status: " +
                    error.response.status +
                    "\nMessage: " +
                    JSON.stringify(error.response.data)
                );
            } else {
                alert(
                    "Connection Error: " + error.message
                );
            }
        }
    };

    return (
        <div style={styles.container}>
            <form
                style={styles.form}
                onSubmit={handleLogin}
            >
                <h2>Welcome Back!</h2>

                <p>Login to your account</p>

                <input
                    type="email"
                    placeholder="Email Address"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                />

                <input
                    type="password"
                    placeholder="Password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                />

                <button type="submit">
                    Login
                </button>

                <p>
                    Don't have an account?{" "}
                    <Link to="/register">Register</Link>
                </p>
            </form>
        </div>
    );
}

const styles = {
    container: {
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        minHeight: "80vh"
    },

    form: {
        display: "flex",
        flexDirection: "column",
        gap: "15px",
        width: "320px",
        padding: "30px",
        boxShadow: "0 0 10px #ccc",
        borderRadius: "10px"
    }
};

export default Login;
