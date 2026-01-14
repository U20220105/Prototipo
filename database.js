const sqlite3 = require('sqlite3').verbose();
const path = require('path');

// En producción, usar /tmp para datos temporales
const dbPath = process.env.NODE_ENV === 'production' 
    ? '/tmp/usuarios.db'
    : path.join(__dirname, 'usuarios.db');

const db = new sqlite3.Database(dbPath, (err) => {
    if (err) {
        console.error('error al conectar con la base de datos', err.message);
    } else {
        console.log('base de datos conectada en:', dbPath);
    }
});

// crear tabla usuarios si no existe
db.serialize(() => {
    db.run(`
        CREATE TABLE IF NOT EXISTS usuarios (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            usuario TEXT UNIQUE NOT NULL,
            email TEXT UNIQUE NOT NULL,
            password TEXT NOT NULL
        )
    `);
});

module.exports = db;