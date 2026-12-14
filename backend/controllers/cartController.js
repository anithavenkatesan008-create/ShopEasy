
const db = require("../config/db");

// ADD PRODUCT TO CART WITH STOCK VALIDATION
exports.addToCart = (req, res) => {

    const { product_id, quantity } = req.body;
    const user_id = req.user.id;

    const qty = quantity === undefined ? 1 : Number(quantity);

    if (!product_id) {
        return res.status(400).json({
            message: "Product ID is required"
        });
    }

    if (!Number.isInteger(qty) || qty <= 0) {
        return res.status(400).json({
            message: "Quantity must be a positive whole number"
        });
    }

    // Check product availability
    db.query(
        "SELECT id, name, stock FROM products WHERE id = ?",
        [product_id],
        (err, productResults) => {

            if (err) {
                console.log("PRODUCT CHECK ERROR:", err);
                return res.status(500).json({
                    message: "Database error"
                });
            }

            if (productResults.length === 0) {
                return res.status(404).json({
                    message: "Product not found"
                });
            }

            const product = productResults[0];
            const availableStock = Number(product.stock);

            if (availableStock <= 0) {
                return res.status(400).json({
                    message: "Sorry, this product is out of stock!"
                });
            }

            // Check existing cart quantity
            db.query(
                "SELECT id, quantity FROM cart WHERE user_id = ? AND product_id = ?",
                [user_id, product_id],
                (err, cartResults) => {

                    if (err) {
                        console.log("CART CHECK ERROR:", err);
                        return res.status(500).json({
                            message: "Database error"
                        });
                    }

                    const currentQuantity = cartResults.length > 0
                        ? Number(cartResults[0].quantity)
                        : 0;

                    const newQuantity = currentQuantity + qty;

                    // Validate total requested quantity
                    if (newQuantity > availableStock) {
                        return res.status(400).json({
                            message: `Only ${availableStock} units of ${product.name} are available. You already have ${currentQuantity} in your cart.`
                        });
                    }

                    if (cartResults.length > 0) {

                        // Update existing cart item
                        db.query(
                            "UPDATE cart SET quantity = ? WHERE id = ? AND user_id = ?",
                            [newQuantity, cartResults[0].id, user_id],
                            (err) => {

                                if (err) {
                                    console.log("CART UPDATE ERROR:", err);
                                    return res.status(500).json({
                                        message: "Failed to update cart"
                                    });
                                }

                                res.json({
                                    message: "Cart quantity updated!",
                                    quantity: newQuantity
                                });
                            }
                        );

                    } else {

                        // Insert new cart item
                        db.query(
                            "INSERT INTO cart (user_id, product_id, quantity) VALUES (?, ?, ?)",
                            [user_id, product_id, qty],
                            (err) => {

                                if (err) {
                                    console.log("ADD CART ERROR:", err);
                                    return res.status(500).json({
                                        message: "Failed to add product"
                                    });
                                }

                                res.status(201).json({
                                    message: "Product added to cart!",
                                    quantity: qty
                                });
                            }
                        );
                    }
                }
            );
        }
    );
};


// GET USER'S CART
exports.getCart = (req, res) => {

    const user_id = req.user.id;

    const sql = `
        SELECT
            cart.id,
            cart.product_id,
            cart.quantity,
            products.name,
            products.price,
            products.image,
            products.stock
        FROM cart
        JOIN products ON cart.product_id = products.id
        WHERE cart.user_id = ?
    `;

    db.query(sql, [user_id], (err, results) => {

        if (err) {
            console.log("GET CART ERROR:", err);
            return res.status(500).json({
                message: "Failed to fetch cart"
            });
        }

        res.json(results);
    });
};


// REMOVE PRODUCT FROM CART
exports.removeFromCart = (req, res) => {

    const user_id = req.user.id;
    const cart_id = req.params.id;

    db.query(
        "DELETE FROM cart WHERE id = ? AND user_id = ?",
        [cart_id, user_id],
        (err, result) => {

            if (err) {
                console.log("REMOVE CART ERROR:", err);
                return res.status(500).json({
                    message: "Failed to remove product"
                });
            }

            if (result.affectedRows === 0) {
                return res.status(404).json({
                    message: "Cart item not found"
                });
            }

            res.json({
                message: "Product removed from cart!"
            });
        }
    );
};


// DECREASE PRODUCT QUANTITY
exports.decreaseQuantity = (req, res) => {

    const user_id = req.user.id;
    const cart_id = req.params.id;

    db.query(
        "SELECT quantity FROM cart WHERE id = ? AND user_id = ?",
        [cart_id, user_id],
        (err, results) => {

            if (err) {
                console.log("QUANTITY CHECK ERROR:", err);
                return res.status(500).json({
                    message: "Database error"
                });
            }

            if (results.length === 0) {
                return res.status(404).json({
                    message: "Cart item not found"
                });
            }

            if (Number(results[0].quantity) <= 1) {
                return res.json({
                    message: "Minimum quantity is 1"
                });
            }

            db.query(
                "UPDATE cart SET quantity = quantity - 1 WHERE id = ? AND user_id = ?",
                [cart_id, user_id],
                (err) => {

                    if (err) {
                        console.log("DECREASE QUANTITY ERROR:", err);
                        return res.status(500).json({
                            message: "Failed to decrease quantity"
                        });
                    }

                    res.json({
                        message: "Quantity decreased successfully!"
                    });
                }
            );
        }
    );
};
