
import React, { useEffect, useState } from "react";
import axios from "axios";

function AdminDashboard() {

    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);

    const statuses = [
        "Pending",
        "Shipped",
        "Delivered",
        "Cancelled"
    ];

    // Fetch all customer orders
    const fetchAllOrders = async () => {

        const token = localStorage.getItem("token");

        try {

            const response = await axios.get(
                "http://localhost:5000/api/orders/admin/all",
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            setOrders(response.data);

        } catch (error) {

            console.log("Admin Orders Error:", error);

            alert(
                error.response?.data?.message ||
                "Failed to fetch orders"
            );

        } finally {

            setLoading(false);
        }
    };

    useEffect(() => {
        fetchAllOrders();
    }, []);

    // Summary calculations
    const totalOrders = orders.length;

    const pendingOrders = orders.filter(
        order => order.status === "Pending"
    ).length;

    const shippedOrders = orders.filter(
        order => order.status === "Shipped"
    ).length;

    const deliveredOrders = orders.filter(
        order => order.status === "Delivered"
    ).length;

    const cancelledOrders = orders.filter(
        order => order.status === "Cancelled"
    ).length;

    // Change status in frontend
    const handleStatusChange = (orderId, newStatus) => {

        setOrders(previousOrders =>
            previousOrders.map(order =>
                order.id === orderId
                    ? { ...order, status: newStatus }
                    : order
            )
        );
    };

    // Update status in database
    const updateStatus = async (orderId, status) => {

        const token = localStorage.getItem("token");

        try {

            const response = await axios.put(
                `http://localhost:5000/api/orders/admin/update-status/${orderId}`,
                { status },
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            alert(response.data.message);

            fetchAllOrders();

        } catch (error) {

            console.log("Update Status Error:", error);

            alert(
                error.response?.data?.message ||
                "Failed to update order status"
            );

            fetchAllOrders();
        }
    };

    return (

        <div style={styles.container}>

            <h1 style={styles.heading}>
                Admin Dashboard 🛠️
            </h1>

            <p style={styles.subtitle}>
                Manage your ShopEasy store and customer orders.
            </p>

            <h2 style={styles.sectionHeading}>
                Order Summary
            </h2>

            <div style={styles.summaryContainer}>

                <div style={styles.totalCard}>
                    <h1>{totalOrders}</h1>
                    <p>Total Orders</p>
                </div>

                <div style={styles.pendingCard}>
                    <h1>{pendingOrders}</h1>
                    <p>Pending Orders</p>
                </div>

                <div style={styles.shippedCard}>
                    <h1>{shippedOrders}</h1>
                    <p>Shipped Orders</p>
                </div>

                <div style={styles.deliveredCard}>
                    <h1>{deliveredOrders}</h1>
                    <p>Delivered Orders</p>
                </div>

                <div style={styles.cancelledCard}>
                    <h1>{cancelledOrders}</h1>
                    <p>Cancelled Orders</p>
                </div>

            </div>

            <h2 style={styles.sectionHeading}>
                All Customer Orders 📦
            </h2>

            {loading ? (

                <p>Loading orders...</p>

            ) : orders.length === 0 ? (

                <p>No customer orders found.</p>

            ) : (

                <div style={styles.tableContainer}>

                    <table style={styles.table}>

                        <thead>
                            <tr>
                                <th style={styles.th}>Order ID</th>
                                <th style={styles.th}>Customer</th>
                                <th style={styles.th}>Email</th>
                                <th style={styles.th}>Amount</th>
                                <th style={styles.th}>Address</th>
                                <th style={styles.th}>Status</th>
                                <th style={styles.th}>Date</th>
                                <th style={styles.th}>Action</th>
                            </tr>
                        </thead>

                        <tbody>

                            {orders.map(order => (

                                <tr key={order.id}>

                                    <td style={styles.td}>
                                        #{order.id}
                                    </td>

                                    <td style={styles.td}>
                                        {order.customer_name}
                                    </td>

                                    <td style={styles.td}>
                                        {order.customer_email}
                                    </td>

                                    <td style={styles.td}>
                                        ₹{Number(order.total_amount).toFixed(2)}
                                    </td>

                                    <td style={styles.td}>
                                        {order.delivery_address}
                                    </td>

                                    <td style={styles.td}>

                                        <select
                                            value={order.status}
                                            onChange={e =>
                                                handleStatusChange(
                                                    order.id,
                                                    e.target.value
                                                )
                                            }
                                            style={styles.select}
                                        >

                                            {statuses.map(status => (

                                                <option
                                                    key={status}
                                                    value={status}
                                                >
                                                    {status}
                                                </option>

                                            ))}

                                        </select>

                                    </td>

                                    <td style={styles.td}>
                                        {new Date(
                                            order.created_at
                                        ).toLocaleDateString()}
                                    </td>

                                    <td style={styles.td}>

                                        <button
                                            onClick={() =>
                                                updateStatus(
                                                    order.id,
                                                    order.status
                                                )
                                            }
                                            style={styles.button}
                                        >
                                            Update
                                        </button>

                                    </td>

                                </tr>

                            ))}

                        </tbody>

                    </table>

                </div>

            )}

        </div>
    );
}

// Dashboard styling
const styles = {

    container: {
        padding: "30px",
        backgroundColor: "#0f172a",
        color: "#ffffff",
        minHeight: "100vh",
        boxSizing: "border-box"
    },

    heading: {
        color: "#ffffff",
        marginBottom: "5px"
    },

    subtitle: {
        color: "#cbd5e1",
        marginBottom: "30px"
    },

    sectionHeading: {
        color: "#ffffff",
        marginTop: "30px",
        marginBottom: "20px"
    },

    summaryContainer: {
        display: "flex",
        flexWrap: "wrap",
        gap: "20px",
        marginBottom: "35px"
    },

    totalCard: {
        backgroundColor: "#2563eb",
        color: "white",
        padding: "20px",
        borderRadius: "12px",
        minWidth: "150px",
        textAlign: "center",
        flex: "1"
    },

    pendingCard: {
        backgroundColor: "#b45309",
        color: "white",
        padding: "20px",
        borderRadius: "12px",
        minWidth: "150px",
        textAlign: "center",
        flex: "1"
    },

    shippedCard: {
        backgroundColor: "#0369a1",
        color: "white",
        padding: "20px",
        borderRadius: "12px",
        minWidth: "150px",
        textAlign: "center",
        flex: "1"
    },

    deliveredCard: {
        backgroundColor: "#15803d",
        color: "white",
        padding: "20px",
        borderRadius: "12px",
        minWidth: "150px",
        textAlign: "center",
        flex: "1"
    },

    cancelledCard: {
        backgroundColor: "#b91c1c",
        color: "white",
        padding: "20px",
        borderRadius: "12px",
        minWidth: "150px",
        textAlign: "center",
        flex: "1"
    },

    tableContainer: {
        overflowX: "auto",
        backgroundColor: "#1e293b",
        borderRadius: "10px"
    },

    table: {
        width: "100%",
        borderCollapse: "collapse",
        minWidth: "850px"
    },

    th: {
        backgroundColor: "#334155",
        color: "#ffffff",
        padding: "14px",
        textAlign: "left"
    },

    td: {
        padding: "14px",
        borderBottom: "1px solid #475569",
        color: "#ffffff"
    },

    select: {
        padding: "8px",
        borderRadius: "5px",
        border: "1px solid #64748b",
        backgroundColor: "#334155",
        color: "white",
        cursor: "pointer"
    },

    button: {
        backgroundColor: "#16a34a",
        color: "white",
        border: "none",
        padding: "9px 15px",
        borderRadius: "5px",
        cursor: "pointer",
        fontWeight: "bold"
    }

};

export default AdminDashboard;
