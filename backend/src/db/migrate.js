require('dotenv').config();
const fs = require('fs');
const path = require('path');
const pool = require('../config/db');

async function migrate() {
  const client = await pool.connect();
  try {
    const schemaPath = path.join(__dirname, 'schema.sql');
    const sql = fs.readFileSync(schemaPath, 'utf8');
    
    console.log('--- Iniciando creación del esquema en PostgreSQL ---');
    await client.query(sql);
    
    // Crear un usuario admin por defecto
    const bcrypt = require('bcrypt');
    const userExist = await client.query("SELECT * FROM users WHERE username = 'admin'");
    if (userExist.rows.length === 0) {
      const salt = await bcrypt.genSalt(10);
      const passwordHash = await bcrypt.hash('admin123', salt);
      await client.query(
        "INSERT INTO users (username, password_hash, role) VALUES ('admin', $1, 'admin')",
        [passwordHash]
      );
      console.log('--- Usuario admin por defecto creado (admin/admin123) ---');
    }
    
    console.log('--- Esquema importado exitosamente ---');
  } catch (error) {
    console.error('Error durante la migración:', error);
  } finally {
    client.release();
    pool.end();
  }
}

migrate();
