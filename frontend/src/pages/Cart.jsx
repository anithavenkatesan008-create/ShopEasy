
import React, { useEffect, useState } from "react";
import API from "../api";
import { useNavigate } from "react-router-dom";

function Cart() {
    const [cartItems, setCartItems] = useState([]);
    const navigate = useNavigate();

    useEffect(() => {
        fetchCart();
    }, []);

    const fetchCart = async () => {
        const token = localStorage.getItem("token");

        try {
            const response = await API.get(
                "/api/cart",
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            setCartItems(response.data);
        } catch (error) {
            console.log("Cart Error:", error);
        }
    };

    // Remove complete product
    const handleRemove = async (cartId) => {
        const token = localStorage.getItem("token");

        try {
            const response = await API.delete(
                `/api/cart/remove/${cartId}`,
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            alert(response.data.message);
            fetchCart();
        } catch (error) {
            alert("Failed to remove product");
        }
    };

    // Decrease quantity
    const handleDecrease = async (cartId) => {
        const token = localStorage.getItem("token");

        try {
            const response = await API.put(
                `/api/cart/decrease/${cartId}`,
                {},
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            if (response.data.message === "Minimum quantity is 1") {
                alert(response.data.message);
            }

            fetchCart();
        } catch (error) {
            alert("Failed to decrease quantity");
        }
    };

    // Increase quantity
    const handleIncrease = async (productId) => {
        const token = localStorage.getItem("token");

        try {
            await API.post(
                "/api/cart/add",
                {
                    product_id: productId,
                    quantity: 1
                },
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            fetchCart();
        } catch (error) {
            alert(
                error.response?.data?.message ||
                "Failed to increase quantity"
            );
        }
    };

    const total = cartItems.reduce(
        (sum, item) => sum + Number(item.price) * item.quantity,
        0
    );

    return (
        <div style={{ padding: "30px" }}>
            <h1>My Shopping Cart 🛒</h1>

            {cartItems.length === 0 ? (
                <p>Your cart is empty!</p>
            ) : (
                <>
                    {cartItems.map((item) => (
                        <div key={item.id} style={styles.card}>
                            <img
                                src={item.image}
                                alt={item.name}
                                style={styles.image}
                            />

                            <div>
                                <h3>{item.name}</h3>

                                <p>Price: ₹{item.price}</p>

                                <div style={styles.quantity}>
                                    <button
                                        onClick={() => handleDecrease(item.id)}
                                    >
                                        −
                                    </button>

                                    <strong>{item.quantity}</strong>

                                    <button
                                        onClick={() =>
                                            handleIncrease(item.product_id)
                                        }
                                    >
                                        +
                                    </button>
                                </div>

                                <p>
                                    Subtotal: ₹
                                    {(item.price * item.quantity).toFixed(2)}
                                </p>

                                <button
                                    style={styles.removeButton}
                                    onClick={() => handleRemove(item.id)}
                                >
                                    Remove
                                </button>
                            </div>
                        </div>
                    ))}

                    <h2>Total Amount: ₹{total.toFixed(2)}</h2>

                    <button
                        style={styles.checkoutButton}
                        onClick={() => navigate("/checkout")}
                    >
                        Proceed to Checkout
                    </button>
                </>
            )}
        </div>
    );
}

const styles = {
    card: {
        display: "flex",
        alignItems: "center",
        gap: "20px",
        padding: "15px",
        marginBottom: "15px",
        border: "1px solid #ddd",
        borderRadius: "10px"
    },

    image: {
        width: "120px",
        height: "100px",
        objectFit: "cover",
        borderRadius: "8px"
    },

    quantity: {
        display: "flex",
        alignItems: "center",
        gap: "15px",
        margin: "10px 0"
    },

    removeButton: {
        padding: "8px 15px",
        backgroundColor: "#e74c3c",
        color: "white",
        border: "none",
        borderRadius: "5px",
        cursor: "pointer"
    },

    checkoutButton: {
        padding: "12px 25px",
        backgroundColor: "#27ae60",
        color: "white",
        border: "none",
        borderRadius: "5px",
        cursor: "pointer",
        marginTop: "15px",
        fontSize: "16px"
    }
};

export default Cart;
