
import React, { useEffect, useState } from "react";
import axios from "axios";
import { useParams, useNavigate } from "react-router-dom";

function OrderDetails() {
    const { id } = useParams();

    const [orderItems, setOrderItems] = useState([]);
    const [loading, setLoading] = useState(true);

    const navigate = useNavigate();

    useEffect(() => {
        fetchOrderDetails();
    }, [id]);

    // Fetch individual order details
    const fetchOrderDetails = async () => {
        const token = localStorage.getItem("token");

        try {
            const response = await axios.get(
                `http://localhost:5000/api/orders/${id}`,
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            setOrderItems(response.data);

        } catch (error) {
            console.log("Order Details Error:", error);
            alert(
                error.response?.data?.message ||
                "Failed to fetch order details"
            );
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return <h2 style={{ textAlign: "center" }}>Loading...</h2>;
    }

    if (orderItems.length === 0) {
        return <h2 style={{ textAlign: "center" }}>Order not found!</h2>;
    }

    const order = orderItems[0];

    return (
        <div style={styles.container}>

            <h1>Order Details 📦</h1>

            <div style={styles.card}>

                <h2>Order #{order.order_id}</h2>

                <p>
                    <strong>Status:</strong> {order.status}
                </p>

                <p>
                    <strong>Delivery Address:</strong>{" "}
                    {order.delivery_address}
                </p>

                <p>
                    <strong>Order Date:</strong>{" "}
                    {new Date(order.created_at).toLocaleString()}
                </p>

                <hr />

                <h2>Purchased Products</h2>

                {orderItems.map((item, index) => (
                    <div key={index} style={styles.product}>

                        <img
                            src={item.product_image}
                            alt={item.product_name}
                            style={styles.image}
                        />

                        <div>
                            <h3>{item.product_name}</h3>

                            <p>Price: ₹{item.price}</p>

                            <p>Quantity: {item.quantity}</p>

                            <p>
                                Subtotal: ₹
                                {(item.price * item.quantity).toFixed(2)}
                            </p>
                        </div>

                    </div>
                ))}

                <hr />

                <h2>
                    Total Amount: ₹
                    {Number(order.total_amount).toFixed(2)}
                </h2>

                <button
                    onClick={() => navigate("/my-orders")}
                    style={styles.button}
                >
                    Back to My Orders
                </button>

            </div>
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
        padding: "25px",
        border: "1px solid #ddd",
        borderRadius: "10px",
        boxShadow: "0 2px 8px rgba(0,0,0,0.1)"
    },
    product: {
        display: "flex",
        alignItems: "center",
        gap: "20px",
        padding: "15px 0",
        borderBottom: "1px solid #ddd"
    },
    image: {
        width: "120px",
        height: "100px",
        objectFit: "cover",
        borderRadius: "8px"
    },
    button: {
        padding: "12px 20px",
        backgroundColor: "#222",
        color: "white",
        border: "none",
        borderRadius: "5px",
        cursor: "pointer",
        marginTop: "15px"
    }
};

export default OrderDetails;
