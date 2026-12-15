
import React, { useState } from "react";
import API from "../api";
import { Link, useNavigate } from "react-router-dom";

function Register() {
    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");

    const navigate = useNavigate();

    const handleRegister = async (e) => {
        e.preventDefault();

        try {
            const response = await API.post(
                "/api/auth/register",
                {
                    name,
                    email,
                    password
                }
            );

            alert(response.data.message);

            navigate("/login");

        } catch (error) {
            console.error("Registration Error:", error);

            if (error.response) {
                alert(
                    "Server Error: " +
                    error.response.status +
                    "\n" +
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
                onSubmit={handleRegister}
            >
                <h2>Create Account</h2>

                <p>Join our online shopping store</p>

                <input
                    type="text"
                    placeholder="Full Name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                />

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
                    minLength="6"
                />

                <button type="submit">
                    Register
                </button>

                <p>
                    Already have an account?{" "}
                    <Link to="/login">Login</Link>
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

export default Register;
