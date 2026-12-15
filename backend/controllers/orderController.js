
const db = require("../config/db");

// ==================================
// PLACE ORDER WITH STOCK VALIDATION
// ==================================

exports.placeOrder = (req, res) => {
    const user_id = req.user.id;
    const { address } = req.body;

    if (!address || !address.trim()) {
        return res.status(400).json({
            message: "Delivery address is required"
        });
    }

    // Get one connection from the pool
    db.getConnection((err, connection) => {
        if (err) {
            console.log("CONNECTION ERROR:", err);

            return res.status(500).json({
                message: "Database connection failed"
            });
        }

        // Start transaction
        connection.beginTransaction((err) => {
            if (err) {
                console.log("TRANSACTION ERROR:", err);
                connection.release();

                return res.status(500).json({
                    message: "Transaction failed"
                });
            }

            // Rollback helper
            const failOrder = (status, message, error) => {
                if (error) {
                    console.log("ORDER ERROR:", error);
                }

                connection.rollback(() => {
                    connection.release();

                    if (!res.headersSent) {
                        res.status(status).json({
                            message: message
                        });
                    }
                });
            };

            // Fetch cart items and lock product rows
            const cartSql = `
                SELECT
                    cart.product_id,
                    cart.quantity,
                    products.name,
                    products.price,
                    products.stock
                FROM cart
                JOIN products ON cart.product_id = products.id
                WHERE cart.user_id = ?
                FOR UPDATE
            `;

            connection.query(cartSql, [user_id], (err, items) => {
                if (err) {
                    return failOrder(
                        500,
                        "Failed to fetch cart",
                        err
                    );
                }

                if (items.length === 0) {
                    return failOrder(
                        400,
                        "Your cart is empty"
                    );
                }

                // Validate available stock
                for (const item of items) {

                    if (Number(item.stock) <= 0) {
                        return failOrder(
                            400,
                            `${item.name} is out of stock`
                        );
                    }

                    if (
                        Number(item.quantity) >
                        Number(item.stock)
                    ) {
                        return failOrder(
                            400,
                            `Insufficient stock for ${item.name}. Available stock: ${item.stock}`
                        );
                    }
                }

                // Calculate total amount
                const total = items.reduce(
                    (sum, item) =>
                        sum +
                        Number(item.price) *
                        Number(item.quantity),
                    0
                );

                // Create order
                connection.query(
                    `INSERT INTO orders
                    (user_id, total_amount, delivery_address)
                    VALUES (?, ?, ?)`,
                    [user_id, total, address.trim()],
                    (err, result) => {

                        if (err) {
                            return failOrder(
                                500,
                                "Failed to create order",
                                err
                            );
                        }

                        const order_id = result.insertId;

                        // Prepare order items
                        const orderItems = items.map(item => [
                            order_id,
                            item.product_id,
                            item.quantity,
                            item.price
                        ]);

                        // Save order items
                        connection.query(
                            `INSERT INTO order_items
                            (order_id, product_id, quantity, price)
                            VALUES ?`,
                            [orderItems],
                            (err) => {

                                if (err) {
                                    return failOrder(
                                        500,
                                        "Failed to save order items",
                                        err
                                    );
                                }

                                // Update product stock
                                const updateStock = (index) => {

                                    if (index >= items.length) {
                                        return clearCart();
                                    }

                                    const item = items[index];

                                    connection.query(
                                        `UPDATE products
                                        SET stock = stock - ?
                                        WHERE id = ? AND stock >= ?`,
                                        [
                                            item.quantity,
                                            item.product_id,
                                            item.quantity
                                        ],
                                        (err, result) => {

                                            if (err) {
                                                return failOrder(
                                                    500,
                                                    "Failed to update product stock",
                                                    err
                                                );
                                            }

                                            if (result.affectedRows === 0) {
                                                return failOrder(
                                                    400,
                                                    `Insufficient stock for ${item.name}`
                                                );
                                            }

                                            updateStock(index + 1);
                                        }
                                    );
                                };

                                // Clear user's cart
                                const clearCart = () => {

                                    connection.query(
                                        "DELETE FROM cart WHERE user_id = ?",
                                        [user_id],
                                        (err) => {

                                            if (err) {
                                                return failOrder(
                                                    500,
                                                    "Failed to clear cart",
                                                    err
                                                );
                                            }

                                            // Commit transaction
                                            connection.commit((err) => {

                                                if (err) {
                                                    console.log(
                                                        "COMMIT ERROR:",
                                                        err
                                                    );

                                                    return connection.rollback(() => {
                                                        connection.release();

                                                        if (!res.headersSent) {
                                                            res.status(500).json({
                                                                message: "Order failed"
                                                            });
                                                        }
                                                    });
                                                }

                                                connection.release();

                                                res.status(201).json({
                                                    message: "Order placed successfully!",
                                                    order_id: order_id,
                                                    total_amount: total
                                                });
                                            });
                                        }
                                    );
                                };

                                updateStock(0);
                            }
                        );
                    }
                );
            });
        });
    });
};


// ==================================
// GET MY ORDERS
// ==================================

exports.getMyOrders = (req, res) => {

    const user_id = req.user.id;

    const sql = `
        SELECT
            id,
            total_amount,
            delivery_address,
            status,
            created_at
        FROM orders
        WHERE user_id = ?
        ORDER BY created_at DESC
    `;

    db.query(sql, [user_id], (err, results) => {

        if (err) {
            console.log("GET ORDERS ERROR:", err);

            return res.status(500).json({
                message: "Failed to fetch orders"
            });
        }

        res.json(results);
    });
};


// ==================================
// GET INDIVIDUAL ORDER DETAILS
// ==================================

exports.getOrderDetails = (req, res) => {

    const user_id = req.user.id;
    const order_id = req.params.id;

    const sql = `
        SELECT
            orders.id AS order_id,
            orders.total_amount,
            orders.delivery_address,
            orders.status,
            orders.created_at,
            order_items.product_id,
            order_items.quantity,
            order_items.price,
            products.name AS product_name,
            products.image AS product_image
        FROM orders
        JOIN order_items
            ON orders.id = order_items.order_id
        JOIN products
            ON order_items.product_id = products.id
        WHERE orders.id = ?
        AND orders.user_id = ?
    `;

    db.query(sql, [order_id, user_id], (err, results) => {

        if (err) {
            console.log("ORDER DETAILS ERROR:", err);

            return res.status(500).json({
                message: "Failed to fetch order details"
            });
        }

        if (results.length === 0) {
            return res.status(404).json({
                message: "Order not found"
            });
        }

        res.json(results);
    });
};


// ==================================
// ADMIN - GET ALL CUSTOMER ORDERS
// ==================================

exports.getAllOrders = (req, res) => {

    const sql = `
        SELECT
            orders.id,
            orders.user_id,
            users.name AS customer_name,
            users.email AS customer_email,
            orders.total_amount,
            orders.delivery_address,
            orders.status,
            orders.created_at
        FROM orders
        JOIN users ON orders.user_id = users.id
        ORDER BY orders.created_at DESC
    `;

    db.query(sql, (err, results) => {

        if (err) {
            console.log("ADMIN GET ORDERS ERROR:", err);

            return res.status(500).json({
                message: "Failed to fetch customer orders"
            });
        }

        res.json(results);
    });
};


// ==================================
// ADMIN - UPDATE ORDER STATUS
// ==================================

exports.updateOrderStatus = (req, res) => {

    const order_id = req.params.id;
    const { status } = req.body;

    const allowedStatuses = [
        "Pending",
        "Shipped",
        "Delivered",
        "Cancelled"
    ];

    if (!allowedStatuses.includes(status)) {
        return res.status(400).json({
            message: "Invalid order status"
        });
    }

    const sql = `
        UPDATE orders
        SET status = ?
        WHERE id = ?
    `;

    db.query(sql, [status, order_id], (err, result) => {

        if (err) {
            console.log("UPDATE STATUS ERROR:", err);

            return res.status(500).json({
                message: "Failed to update order status"
            });
        }

        if (result.affectedRows === 0) {
            return res.status(404).json({
                message: "Order not found"
            });
        }

        res.json({
            message: "Order status updated successfully!",
            status: status
        });
    });
};
