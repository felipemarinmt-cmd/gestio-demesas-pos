const pool = require('../config/db');

const getProducts = async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT p.*, c.name as category_name 
      FROM products p 
      LEFT JOIN categories c ON p.category_id = c.id 
      ORDER BY p.id ASC
    `);
    res.json(result.rows);
  } catch (error) {
    console.error('Error en getProducts:', error);
    res.status(500).json({ message: 'Error interno del servidor' });
  }
};

const getProductById = async (req, res) => {
  try {
    const { id } = req.params;
    const result = await pool.query('SELECT * FROM products WHERE id = $1', [id]);
    if (result.rows.length === 0) return res.status(404).json({ message: 'Producto no encontrado' });
    res.json(result.rows[0]);
  } catch (error) {
    console.error('Error en getProductById:', error);
    res.status(500).json({ message: 'Error interno del servidor' });
  }
};

const createProduct = async (req, res) => {
  try {
    const { category_id, name, description, price, is_available, image_url } = req.body;
    if (!name || price === undefined) return res.status(400).json({ message: 'Nombre y precio son requeridos' });

    const result = await pool.query(
      'INSERT INTO products (category_id, name, description, price, is_available, image_url) VALUES ($1, $2, $3, $4, $5, $6) RETURNING *',
      [category_id, name, description, price, is_available, image_url]
    );
    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error('Error en createProduct:', error);
    res.status(500).json({ message: 'Error interno del servidor' });
  }
};

const updateProduct = async (req, res) => {
  try {
    const { id } = req.params;
    const { category_id, name, description, price, is_available, image_url } = req.body;
    const result = await pool.query(
      `UPDATE products 
       SET category_id = COALESCE($1, category_id), 
           name = COALESCE($2, name), 
           description = COALESCE($3, description), 
           price = COALESCE($4, price), 
           is_available = COALESCE($5, is_available), 
           image_url = COALESCE($6, image_url) 
       WHERE id = $7 RETURNING *`,
      [category_id, name, description, price, is_available, image_url, id]
    );
    if (result.rows.length === 0) return res.status(404).json({ message: 'Producto no encontrado' });
    res.json(result.rows[0]);
  } catch (error) {
    console.error('Error en updateProduct:', error);
    res.status(500).json({ message: 'Error interno del servidor' });
  }
};

const deleteProduct = async (req, res) => {
  try {
    const { id } = req.params;
    const result = await pool.query('DELETE FROM products WHERE id = $1 RETURNING *', [id]);
    if (result.rows.length === 0) return res.status(404).json({ message: 'Producto no encontrado' });
    res.json({ message: 'Producto eliminado con éxito' });
  } catch (error) {
    console.error('Error en deleteProduct:', error);
    res.status(500).json({ message: 'Error interno del servidor' });
  }
};

module.exports = { getProducts, getProductById, createProduct, updateProduct, deleteProduct };
