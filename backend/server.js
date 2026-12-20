import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import { connectDB, isMongoConnected } from './config/db.js';
import { initCatalogStore } from './services/catalogStore.js';
import catalogRoutes from './routes/catalogRoutes.js';
import evaluationRoutes from './routes/evaluationRoutes.js';
import orderRoutes from './routes/orderRoutes.js';
import adminCatalogRoutes from './routes/adminCatalogRoutes.js';

const app = express();
const PORT = process.env.PORT || 5055;

app.use(cors());
app.use(express.json({ limit: '10mb' }));

app.get('/api/health', (_req, res) => {
  res.json({
    ok: true,
    service: 'asv-mobiles-backend',
    mongoConnected: isMongoConnected(),
  });
});

app.use('/api/catalog', catalogRoutes);
app.use('/api/evaluation', evaluationRoutes);
app.use('/api', orderRoutes);
app.use('/api/admin', adminCatalogRoutes);

app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(500).json({ error: err.message || 'Internal server error' });
});

async function start() {
  await connectDB();
  await initCatalogStore();
  app.listen(PORT, () => {
    console.log(`Backend running on http://localhost:${PORT}`);
  });
}

start();
