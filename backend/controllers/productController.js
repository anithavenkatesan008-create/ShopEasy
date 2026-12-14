
const db = require("../config/db");

// ==================================
// GET ALL PRODUCTS
// ==================================

exports.getAllProducts = (req, res) => {

    const sql = "SELECT * FROM products";

    db.query(sql, (err, results) => {

        if (err) {
            console.log("GET PRODUCTS ERROR:", err);

            return res.status(500).json({
                message: "Failed to fetch products"
            });
        }

        res.json(results);
    });
};


// ==================================
// ADD NEW PRODUCT
// ==================================

exports.addProduct = (req, res) => {

    const {
        name,
        description,
        price,
        image,
        stock,
        category
    } = req.body;

    if (!name || !description || price == null || stock == null || !category) {
        return res.status(400).json({
            message: "Please provide all required product details, including category"
        });
    }

    const sql = `
        INSERT INTO products
        (name, description, price, image, stock, category)
        VALUES (?, ?, ?, ?, ?, ?)
    `;

    db.query(
        sql,
        [name, description, price, image || "", stock, category],
        (err, result) => {

            if (err) {
                console.log("ADD PRODUCT ERROR:", err);

                return res.status(500).json({
                    message: "Failed to add product"
                });
            }

            res.status(201).json({
                message: "Product added successfully!",
                product_id: result.insertId
            });
        }
    );
};


// ==================================
// UPDATE PRODUCT
// ==================================

exports.updateProduct = (req, res) => {

    const product_id = req.params.id;

    const {
        name,
        description,
        price,
        image,
        stock,
        category
    } = req.body;

    if (!name || !description || price == null || stock == null || !category) {
        return res.status(400).json({
            message: "Please provide all required product details, including category"
        });
    }

    const sql = `
        UPDATE products
        SET name = ?,
            description = ?,
            price = ?,
            image = ?,
            stock = ?,
            category = ?
        WHERE id = ?
    `;

    db.query(
        sql,
        [name, description, price, image || "", stock, category, product_id],
        (err, result) => {

            if (err) {
                console.log("UPDATE PRODUCT ERROR:", err);

                return res.status(500).json({
                    message: "Failed to update product"
                });
            }

            if (result.affectedRows === 0) {
                return res.status(404).json({
                    message: "Product not found"
                });
            }

            res.json({
                message: "Product updated successfully!"
            });
        }
    );
};


// ==================================
// DELETE PRODUCT
// ==================================

exports.deleteProduct = (req, res) => {

    const product_id = req.params.id;

    const sql = "DELETE FROM products WHERE id = ?";

    db.query(sql, [product_id], (err, result) => {

        if (err) {
            console.log("DELETE PRODUCT ERROR:", err);

            return res.status(500).json({
                message: "Failed to delete product"
            });
        }

        if (result.affectedRows === 0) {
            return res.status(404).json({
                message: "Product not found"
            });
        }

        res.json({
            message: "Product deleted successfully!"
        });
    });
};
