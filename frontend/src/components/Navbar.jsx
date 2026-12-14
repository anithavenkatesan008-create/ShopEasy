
import React from "react";
import { Link, useNavigate } from "react-router-dom";

function Navbar() {

    const navigate = useNavigate();

    const token = localStorage.getItem("token");

    const user = JSON.parse(
        localStorage.getItem("user") || "null"
    );

    const handleLogout = () => {

        localStorage.removeItem("token");
        localStorage.removeItem("user");

        navigate("/login");

        window.location.reload();
    };

    return (
        <nav style={styles.navbar}>

            <h2 style={styles.logo}>
                ShopEasy 🛒
            </h2>

            <div style={styles.links}>

                <Link to="/" style={styles.link}>
                    Home
                </Link>

                {token && (
                    <>
                        <Link to="/cart" style={styles.link}>
                            Cart
                        </Link>

                        <Link to="/my-orders" style={styles.link}>
                            My Orders
                        </Link>
                    </>
                )}

                {token && user?.role === "admin" && (
                    <>
                        <Link to="/admin" style={styles.adminLink}>
                            Admin Dashboard
                        </Link>

                        <Link to="/admin/products" style={styles.adminLink}>
                            Manage Products
                        </Link>
                    </>
                )}

                {token ? (
                    <>
                        <span style={styles.welcome}>
                            Welcome, {user?.name || "User"}
                        </span>

                        <button
                            onClick={handleLogout}
                            style={styles.button}
                        >
                            Logout
                        </button>
                    </>
                ) : (
                    <>
                        <Link to="/login" style={styles.link}>
                            Login
                        </Link>

                        <Link to="/register" style={styles.link}>
                            Register
                        </Link>
                    </>
                )}

            </div>

        </nav>
    );
}

const styles = {

    navbar: {
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        padding: "15px 30px",
        backgroundColor: "#181818",
        color: "white",
        flexWrap: "wrap",
        gap: "15px"
    },

    logo: {
        margin: 0,
        color: "#a77bff"
    },

    links: {
        display: "flex",
        alignItems: "center",
        gap: "20px",
        flexWrap: "wrap"
    },

    link: {
        color: "white",
        textDecoration: "none"
    },

    adminLink: {
        color: "#c49aff",
        textDecoration: "none",
        fontWeight: "bold"
    },

    welcome: {
        color: "#ddd"
    },

    button: {
        backgroundColor: "#e74c3c",
        color: "white",
        border: "none",
        padding: "8px 15px",
        cursor: "pointer",
        borderRadius: "5px"
    }

};

export default Navbar;
