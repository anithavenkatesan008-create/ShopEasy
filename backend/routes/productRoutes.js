
const express = require("express");
const router = express.Router();

const productController = require("../controllers/productController");

const authMiddleware = require("../middleware/authMiddleware");
const adminMiddleware = authMiddleware.adminMiddleware;

// ==================================
// GET ALL PRODUCTS - PUBLIC
// ==================================

router.get(
    "/",
    productController.getAllProducts
);

// ==================================
// ADD PRODUCT - ADMIN ONLY
// ==================================

router.post(
    "/",
    authMiddleware,
    adminMiddleware,
    productController.addProduct
);

// ==================================
// UPDATE PRODUCT - ADMIN ONLY
// ==================================

router.put(
    "/:id",
    authMiddleware,
    adminMiddleware,
    productController.updateProduct
);

// ==================================
// DELETE PRODUCT - ADMIN ONLY
// ==================================

router.delete(
    "/:id",
    authMiddleware,
    adminMiddleware,
    productController.deleteProduct
);

module.exports = router;
