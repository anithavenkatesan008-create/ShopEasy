
import React, { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

function MyOrders() {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);

    const navigate = useNavigate();

    useEffect(() => {
        fetchOrders();
    }, []);

    // Fetch user's orders
    const fetchOrders = async () => {
        const token = localStorage.getItem("token");

        try {
            const response = await axios.get(
                "http://localhost:5000/api/orders/my-orders",
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            setOrders(response.data);

        } catch (error) {
            console.log("Fetch Orders Error:", error);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div style={styles.container}>

            <h1>My Orders 📦</h1>

            {loading ? (
                <p>Loading your orders...</p>
            ) : orders.length === 0 ? (
                <p>You haven't placed any orders yet!</p>
            ) : (
                orders.map((order) => (
                    <div key={order.id} style={styles.card}>

                        <h2>Order #{order.id}</h2>

                        <p>
                            <strong>Total Amount:</strong>{" "}
                            ₹{Number(order.total_amount).toFixed(2)}
                        </p>

                        <p>
                            <strong>Delivery Address:</strong>{" "}
                            {order.delivery_address}
                        </p>

                        <p>
                            <strong>Status:</strong>{" "}
                            <span style={styles.status}>
                                {order.status}
                            </span>
                        </p>

                        <p>
                            <strong>Order Date:</strong>{" "}
                            {new Date(order.created_at).toLocaleString()}
                        </p>

                        <button
                            style={styles.button}
                            onClick={() =>
                                navigate(`/order-details/${order.id}`)
                            }
                        >
                            View Details
                        </button>

                    </div>
                ))
            )}

        </div>
    );
}

const styles = {
    container: {
        maxWidth: "800px",
        margin: "30px auto",
        padding: "20px"
    },
    card: {
        padding: "20px",
        marginBottom: "20px",
        border: "1px solid #ddd",
        borderRadius: "10px",
        boxShadow: "0 2px 6px rgba(0,0,0,0.1)"
    },
    status: {
        color: "#e67e22",
        fontWeight: "bold"
    },
    button: {
        padding: "10px 20px",
        backgroundColor: "#222",
        color: "white",
        border: "none",
        borderRadius: "5px",
        cursor: "pointer",
        marginTop: "10px"
    }
};

export default MyOrders;
