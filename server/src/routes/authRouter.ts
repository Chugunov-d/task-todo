import { Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import db from '../db';

const router = Router();

router.post('/register', async (req, res) => {
    const { username, password } = req.body;
    if (!username || !password) {
        return res.status(400).json({ message: 'Имя пользователя и пароль обязательны' });
    }

    try {
        const hashedPassword = await bcrypt.hash(password, 10);
        const sql = 'INSERT INTO users (username, passwordHash) VALUES (?, ?)';
        db.run(sql, [username, hashedPassword], function (err:Error) {
            if (err) {
                return res.status(409).json({ message: 'Пользователь с таким именем уже существует' });
            }
            res.status(201).json({ id: this.lastID, username });
        });
    } catch (error) {
        res.status(500).json({ message: 'Ошибка сервера при регистрации' });
    }
});

router.post('/login', (req, res) => {
    const { username, password } = req.body;
    const sql = 'SELECT * FROM users WHERE username = ?';

    db.get(sql, [username], async (err:Error, user: any) => {
        if (err || !user) {
            return res.status(401).json({ message: 'Неверные учетные данные' });
        }

        const isMatch = await bcrypt.compare(password, user.passwordHash);
        if (!isMatch) {
            return res.status(401).json({ message: 'Неверные учетные данные' });
        }

        const accessToken = jwt.sign(
            { userId: user.id, username: user.username },
            process.env.ACCESS_TOKEN_SECRET as string,
            { expiresIn: '15m' }
        );

        const refreshToken = jwt.sign(
            { userId: user.id },
            process.env.REFRESH_TOKEN_SECRET as string,
            { expiresIn: '7d' }
        );

        const tokenSql = 'REPLACE INTO tokens (userId, refreshToken) VALUES (?, ?)';
        db.run(tokenSql, [user.id, refreshToken], (err:Error) => {
            if (err) {
                return res.status(500).json({ message: "Не удалось сохранить refresh token" });
            }
            res.json({ accessToken, refreshToken });
        });
    });
});

router.post('/refresh', (req, res) => {
    const { token } = req.body;
    if (!token) return res.sendStatus(401);

    const sql = 'SELECT * FROM tokens WHERE refreshToken = ?';
    db.get(sql, [token], (err:Error, row: any) => {
        if (!row) return res.status(403).json({ message: "Refresh token не найден" });

        jwt.verify(token, process.env.REFRESH_TOKEN_SECRET as string, (err: any, user: any) => {
            if (err) return res.status(403).json({ message: "Недействительный refresh token" });

            const accessToken = jwt.sign(
                { userId: user.userId, username: user.username },
                process.env.ACCESS_TOKEN_SECRET as string,
                { expiresIn: '15m' }
            );
            res.json({ accessToken });
        });
    });
});


export default router;