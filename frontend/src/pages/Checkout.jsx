
import React, { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

function Checkout() {
    const [cartItems, setCartItems] = useState([]);
    const [address, setAddress] = useState("");

    const navigate = useNavigate();

    useEffect(() => {
        fetchCart();
    }, []);

    const fetchCart = async () => {
        const token = localStorage.getItem("token");

        try {
            const response = await axios.get(
                "http://localhost:5000/api/cart",
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            setCartItems(response.data);

        } catch (error) {
            console.log("Checkout Cart Error:", error);
        }
    };

    const total = cartItems.reduce(
        (sum, item) => sum + item.price * item.quantity,
        0
    );

    const handlePlaceOrder = async (e) => {
        e.preventDefault();

        const token = localStorage.getItem("token");

        try {
            const response = await axios.post(
                "http://localhost:5000/api/orders/place",
                { address },
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            alert(
                response.data.message +
                "\nOrder ID: " + response.data.order_id
            );

            navigate("/");

        } catch (error) {
            alert(
                error.response?.data?.message ||
                "Failed to place order"
            );
        }
    };

    return (
        <div style={styles.container}>
            <h1>Checkout 🛍️</h1>

            <h2>Order Summary</h2>

            {cartItems.length === 0 ? (
                <p>Your cart is empty!</p>
            ) : (
                <>
                    {cartItems.map((item) => (
                        <div key={item.id} style={styles.item}>
                            <span>
                                {item.name} × {item.quantity}
                            </span>

                            <span>
                                ₹{(item.price * item.quantity).toFixed(2)}
                            </span>
                        </div>
                    ))}

                    <h2>Total: ₹{total.toFixed(2)}</h2>

                    <form onSubmit={handlePlaceOrder}>
                        <h2>Delivery Address</h2>

                        <textarea
                            placeholder="Enter your full delivery address"
                            value={address}
                            onChange={(e) => setAddress(e.target.value)}
                            required
                            style={styles.textarea}
                        />

                        <button
                            type="submit"
                            style={styles.button}
                        >
                            Place Order
                        </button>
                    </form>
                </>
            )}
        </div>
    );
}

const styles = {
    container: {
        maxWidth: "600px",
        margin: "40px auto",
        padding: "25px",
        border: "1px solid #ddd",
        borderRadius: "10px"
    },
    item: {
        display: "flex",
        justifyContent: "space-between",
        padding: "12px",
        borderBottom: "1px solid #ddd"
    },
    textarea: {
        width: "100%",
        height: "100px",
        padding: "10px",
        marginBottom: "15px",
        boxSizing: "border-box"
    },
    button: {
        padding: "12px 25px",
        backgroundColor: "#222",
        color: "white",
        border: "none",
        borderRadius: "5px",
        cursor: "pointer"
    }
};

export default Checkout;
