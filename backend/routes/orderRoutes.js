
const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");
const adminMiddleware = authMiddleware.adminMiddleware;

const orderController = require("../controllers/orderController");

// ==================================
// CUSTOMER - PLACE NEW ORDER
// ==================================

router.post(
    "/place",
    authMiddleware,
    orderController.placeOrder
);

// ==================================
// CUSTOMER - GET MY ORDERS
// ==================================

router.get(
    "/my-orders",
    authMiddleware,
    orderController.getMyOrders
);

// ==================================
// ADMIN - GET ALL CUSTOMER ORDERS
// ==================================

router.get(
    "/admin/all",
    authMiddleware,
    adminMiddleware,
    orderController.getAllOrders
);

// ==================================
// ADMIN - UPDATE ORDER STATUS
// ==================================

router.put(
    "/admin/update-status/:id",
    authMiddleware,
    adminMiddleware,
    orderController.updateOrderStatus
);

// ==================================
// CUSTOMER - GET ORDER DETAILS
// ==================================

router.get(
    "/:id",
    authMiddleware,
    orderController.getOrderDetails
);

module.exports = router;
