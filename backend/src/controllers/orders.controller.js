const pool = require('../config/db');

const getOrders = async (req, res) => {
  try {
    const { status } = req.query;
    let query = 'SELECT * FROM orders';
    const params = [];

    if (status) {
      query += ' WHERE status = $1';
      params.push(status);
    }
    query += ' ORDER BY created_at DESC';

    const result = await pool.query(query, params);
    
    // Traer todos los items de cada orden de forma rápida
    const orders = result.rows;
    for (let order of orders) {
      const itemsResult = await pool.query(`
        SELECT oi.*, p.name as product_name 
        FROM order_items oi 
        JOIN products p ON oi.product_id = p.id 
        WHERE oi.order_id = $1
      `, [order.id]);
      order.items = itemsResult.rows;
    }

    res.json(orders);
  } catch (error) {
    console.error('Error en getOrders:', error);
    res.status(500).json({ message: 'Error interno del servidor' });
  }
};

const createOrder = async (req, res) => {
  const client = await pool.connect();
  try {
    const { table_id, items } = req.body;
    const user_id = req.user.id;

    if (!table_id || !items || items.length === 0) {
      return res.status(400).json({ message: 'Mesa e items son requeridos' });
    }

    await client.query('BEGIN');

    const total_amount = items.reduce((acc, item) => acc + (item.quantity * item.unit_price), 0);

    const orderResult = await client.query(
      'INSERT INTO orders (table_id, user_id, total_amount) VALUES ($1, $2, $3) RETURNING *',
      [table_id, user_id, total_amount]
    );
    const order = orderResult.rows[0];

    for (let item of items) {
      await client.query(
        'INSERT INTO order_items (order_id, product_id, quantity, unit_price, notes) VALUES ($1, $2, $3, $4, $5)',
        [order.id, item.product_id, item.quantity, item.unit_price, item.notes]
      );
    }

    // Ocupar mesa
    await client.query(
      "UPDATE tables SET status = 'ocupada', current_order_id = $1 WHERE id = $2",
      [order.id, table_id]
    );

    await client.query('COMMIT');

    const itemsResult = await pool.query(`
      SELECT oi.*, p.name as product_name 
      FROM order_items oi 
      JOIN products p ON oi.product_id = p.id 
      WHERE oi.order_id = $1
    `, [order.id]);
    
    order.items = itemsResult.rows;

    // WebSockets para notificar nueva orden (para vista de KDS Cocina)
    req.io.emit('new_order', order);
    
    const tableUpdate = await pool.query('SELECT * FROM tables WHERE id = $1', [table_id]);
    req.io.emit('table_updated', tableUpdate.rows[0]);

    res.status(201).json(order);
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('Error en createOrder:', error);
    res.status(500).json({ message: 'Error interno del servidor' });
  } finally {
    client.release();
  }
};

const getOrderItemsByStatus = async (req, res) => {
  try {
    const { status } = req.query;
    let query = `
      SELECT oi.*, p.name as product_name, o.table_id, t.table_number
      FROM order_items oi 
      JOIN products p ON oi.product_id = p.id
      JOIN orders o ON oi.order_id = o.id
      JOIN tables t ON o.table_id = t.id
    `;
    const params = [];
    if (status) {
      query += ' WHERE oi.status = $1';
      params.push(status);
    }
    query += ' ORDER BY oi.created_at ASC';

    const result = await pool.query(query, params);
    res.json(result.rows);
  } catch (error) {
    console.error('Error en getOrderItemsByStatus:', error);
    res.status(500).json({ message: 'Error interno del servidor' });
  }
};

const updateOrderItemStatus = async (req, res) => {
  try {
    const { item_id } = req.params;
    const { status } = req.body; 
    
    const result = await pool.query(
      'UPDATE order_items SET status = $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2 RETURNING *',
      [status, item_id]
    );

    if (result.rows.length === 0) return res.status(404).json({ message: 'Item no encontrado' });

    // Notificar cambio en KDS a los meseros (por ejemplo si está 'listo')
    req.io.emit('order_item_updated', result.rows[0]);

    res.json(result.rows[0]);
  } catch (error) {
    console.error('Error en updateOrderItemStatus:', error);
    res.status(500).json({ message: 'Error interno del servidor' });
  }
};

const payOrder = async (req, res) => {
  const client = await pool.connect();
  try {
    const { id } = req.params;

    await client.query('BEGIN');
    const orderResult = await client.query(
      "UPDATE orders SET status = 'cerrado', updated_at = CURRENT_TIMESTAMP WHERE id = $1 RETURNING *",
      [id]
    );
    
    if (orderResult.rows.length === 0) {
      await client.query('ROLLBACK');
      return res.status(404).json({ message: 'Pedido no encontrado' });
    }

    const order = orderResult.rows[0];

    const tableResult = await client.query(
      "UPDATE tables SET status = 'libre', current_order_id = NULL WHERE id = $1 RETURNING *",
      [order.table_id]
    );

    await client.query('COMMIT');

    req.io.emit('table_updated', tableResult.rows[0]);
    req.io.emit('order_paid', order);

    res.json(order);
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('Error en payOrder:', error);
    res.status(500).json({ message: 'Error interno del servidor' });
  } finally {
    client.release();
  }
};

module.exports = { getOrders, createOrder, getOrderItemsByStatus, updateOrderItemStatus, payOrder };
