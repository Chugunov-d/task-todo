import express from 'express';
import cors = require('cors');
import type { Express, Request, Response } from 'express';

const app: Express = express();
const PORT = 3000;

app.use(express.json());
app.use(cors({ origin: '*' }));

app.get('/', (req: Request, res: Response) => {
  res.send('Hello from ESM server!');
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});