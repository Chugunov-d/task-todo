import sqlite3 from 'sqlite3';

const db = new sqlite3.Database('./todo.db', (err) => {
    if (err) {
        console.error("Ошибка при открытии базы данных", err.message);
    } else {
        console.log('Подключено к базе данных SQLite.');
        db.serialize(() => {
            db.run(`CREATE TABLE IF NOT EXISTS users (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                username TEXT UNIQUE NOT NULL,
                passwordHash TEXT NOT NULL
            )`);
            db.run(`CREATE TABLE IF NOT EXISTS tokens (
                userId INTEGER NOT NULL UNIQUE,
                refreshToken TEXT NOT NULL,
                FOREIGN KEY(userId) REFERENCES users(id) ON DELETE CASCADE
            )`);
            db.run(`CREATE TABLE IF NOT EXISTS todos (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                title TEXT NOT NULL,
                completed BOOLEAN DEFAULT 0,
                userId INTEGER NOT NULL,
                FOREIGN KEY(userId) REFERENCES users(id) ON DELETE CASCADE
            )`);
        });
    }
});
export default db;