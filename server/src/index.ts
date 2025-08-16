import express from 'express';
import cors = require('cors');
import type { Express, Request, Response } from 'express';
import dotenv from 'dotenv';
dotenv.config();

import authRouter from './routes/authRouter';
import listRouter from './routes/listRouter';
import {authenticateToken} from './middleware/utils'

const app: Express = express();
const PORT = 3000;

app.use(express.json());
app.use(cors({ origin: '*' }));

app.use('/', authRouter);
app.use('/todos', authenticateToken, listRouter);

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});