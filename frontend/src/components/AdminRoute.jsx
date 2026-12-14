
import React from "react";
import { Navigate, Outlet } from "react-router-dom";

function AdminRoute() {

    const token = localStorage.getItem("token");

    const user = JSON.parse(
        localStorage.getItem("user") || "null"
    );

    // Check whether user is logged in
    if (!token || !user) {
        return <Navigate to="/login" replace />;
    }

    // Check whether logged-in user is admin
    if (user.role !== "admin") {
        return <Navigate to="/" replace />;
    }

    return <Outlet />;
}

export default AdminRoute;
