import cors from 'cors';
import express from 'express';

import { config } from './config.js';
import { connect } from './db.js';
import medicinesRouter from './routes/medicines.js';

const app = express();

app.use(cors());
app.use(express.json());

app.use('/medicines', medicinesRouter);

await connect();
app.listen(config.port, () => {
  console.log(`MedicineTracker API listening on http://localhost:${config.port}`);
});
