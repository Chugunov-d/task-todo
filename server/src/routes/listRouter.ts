import { Router } from 'express';
import db from '../db';
import { AuthenticatedRequest } from '../middleware/utils';

const router = Router();

router.get('/', (req: AuthenticatedRequest, res) => {
    const userId = req.user!.userId;
    db.all('SELECT * FROM todos WHERE userId = ?', [userId], (err, rows) => {
        if (err) {
            return res.status(500).json({ message: 'Ошибка при получении задач' });
        }
        res.json(rows);
    });
});

router.post('/', (req: AuthenticatedRequest, res) => {
    const { title } = req.body;
    const userId = req.user!.userId;
    if (!title) {
        return res.status(400).json({ message: 'Заголовок задачи обязателен' });
    }

    const sql = 'INSERT INTO todos (title, completed, userId) VALUES (?, 0, ?)';
    db.run(sql, [title, userId], function (err) {
        if (err) {
            return res.status(500).json({ message: 'Ошибка при создании задачи' });
        }
        res.status(201).json({ id: this.lastID, title, completed: false, userId });
    });
});

router.put('/:id', (req: AuthenticatedRequest, res) => {
    const { completed } = req.body;
    const todoId = req.params.id;
    const userId = req.user!.userId;

    if (typeof completed !== 'boolean') {
        return res.status(400).json({ message: 'Поле completed должно быть boolean' });
    }

    const sql = 'UPDATE todos SET completed = ? WHERE id = ? AND userId = ?';
    db.run(sql, [completed, todoId, userId], function (err) {
        if (err) {
            return res.status(500).json({ message: 'Ошибка при обновлении задачи' });
        }
        if (this.changes === 0) {
            return res.status(404).json({ message: 'Задача не найдена или у вас нет прав на ее изменение' });
        }
        res.json({ message: 'Задача успешно обновлена' });
    });
});

router.delete('/:id', (req: AuthenticatedRequest, res) => {
    const todoId = req.params.id;
    const userId = req.user!.userId;

    const sql = 'DELETE FROM todos WHERE id = ? AND userId = ?';
    db.run(sql, [todoId, userId], function (err) {
        if (err) {
            return res.status(500).json({ message: 'Ошибка при удалении задачи' });
        }
        if (this.changes === 0) {
            return res.status(404).json({ message: 'Задача не найдена или у вас нет прав на ее удаление' });
        }
        res.status(204).send();
    });
});

export default router;