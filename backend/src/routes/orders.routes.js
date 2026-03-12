const express = require('express');
const router = express.Router();
const { getOrders, createOrder, getOrderItemsByStatus, updateOrderItemStatus, payOrder } = require('../controllers/orders.controller');
const { verifyToken, isWaiterOrAdmin } = require('../middlewares/auth.middleware');

router.get('/', verifyToken, getOrders);
router.post('/', verifyToken, isWaiterOrAdmin, createOrder);

// Ruta para KDS
router.get('/items/kitchen', verifyToken, getOrderItemsByStatus);
router.put('/items/:item_id/status', verifyToken, updateOrderItemStatus);

// Pagar pedido
router.post('/:id/pay', verifyToken, isWaiterOrAdmin, payOrder);

module.exports = router;
