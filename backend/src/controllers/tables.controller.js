const pool = require('../config/db');

const getTables = async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM tables ORDER BY table_number ASC');
    res.json(result.rows);
  } catch (error) {
    console.error('Error en getTables:', error);
    res.status(500).json({ message: 'Error interno del servidor' });
  }
};

const getTableById = async (req, res) => {
  try {
    const { id } = req.params;
    const result = await pool.query('SELECT * FROM tables WHERE id = $1', [id]);
    if (result.rows.length === 0) return res.status(404).json({ message: 'Mesa no encontrada' });
    res.json(result.rows[0]);
  } catch (error) {
    console.error('Error en getTableById:', error);
    res.status(500).json({ message: 'Error interno del servidor' });
  }
};

const createTable = async (req, res) => {
  try {
    const { table_number, capacity } = req.body;
    if (!table_number) return res.status(400).json({ message: 'El número de mesa es requerido' });

    const result = await pool.query(
      'INSERT INTO tables (table_number, capacity) VALUES ($1, $2) RETURNING *',
      [table_number, capacity || 4]
    );
    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error('Error en createTable:', error);
    res.status(500).json({ message: 'Error interno del servidor' });
  }
};

const updateTableStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status, current_order_id } = req.body;
    
    // Convertir undefined a null para no romper SQL
    const order_id = current_order_id === undefined ? null : current_order_id;

    const result = await pool.query(
      'UPDATE tables SET status = COALESCE($1, status), current_order_id = $2 WHERE id = $3 RETURNING *',
      [status, order_id, id]
    );
    
    if (result.rows.length === 0) return res.status(404).json({ message: 'Mesa no encontrada' });
    
    // Notificar a todos los clientes sobre el cambio (POS)
    req.io.emit('table_updated', result.rows[0]);
    
    res.json(result.rows[0]);
  } catch (error) {
    console.error('Error en updateTableStatus:', error);
    res.status(500).json({ message: 'Error interno del servidor' });
  }
};

module.exports = { getTables, getTableById, createTable, updateTableStatus };
