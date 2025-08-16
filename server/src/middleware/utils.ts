import jwt = require('jsonwebtoken')
import type {Request, Response, NextFunction  } from 'express';

export interface AuthenticatedRequest extends Request {
  user?: { userId: number; username: string };
}

export const authenticateToken = (req: AuthenticatedRequest, res: Response, next: NextFunction)=>{
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1]

    if(!token) return res.sendStatus(401);

    jwt.verify(token, process.env.ACCESS_TOKEN_SECRET as string, (err: any, user: any) => {
        if (err) {
            return res.status(403).json({ message: 'Недействительный токен' });
        }
        req.user = user;
        next();
    });
}