
const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");
const cartController = require("../controllers/cartController");

// Add product to cart
router.post("/add", authMiddleware, cartController.addToCart);

// Get cart items
router.get("/", authMiddleware, cartController.getCart);

// Remove complete product
router.delete("/remove/:id", authMiddleware, cartController.removeFromCart);

// Decrease product quantity
router.put("/decrease/:id", authMiddleware, cartController.decreaseQuantity);

module.exports = router;
