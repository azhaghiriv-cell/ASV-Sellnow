import 'dotenv/config';
import dns from 'node:dns';
import express from 'express';
import cors from 'cors';
import { connectDB, isMongoConnected } from './config/db.js';
import { initCatalogStore } from './services/catalogStore.js';
import catalogRoutes from './routes/catalogRoutes.js';
import evaluationRoutes from './routes/evaluationRoutes.js';
import orderRoutes from './routes/orderRoutes.js';
import adminCatalogRoutes from './routes/adminCatalogRoutes.js';
import { requireAdminAuth, signJwt, verifyAdminCredentials } from './services/authService.js';

const app = express();
const PORT = process.env.PORT || 5055;

dns.setServers(['8.8.8.8', '8.8.4.4']);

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

app.post('/api/admin/login', (req, res) => {
  const { username, password } = req.body || {};
  if (!verifyAdminCredentials(username, password)) {
    return res.status(401).json({ error: 'Invalid admin username or password' });
  }
  const token = signJwt({ role: 'admin', username: String(username).trim() });
  res.json({ success: true, token, admin: { username: String(username).trim() } });
});

app.use('/api/admin', requireAdminAuth);
app.use('/api', orderRoutes);
app.use('/api/admin', adminCatalogRoutes);

app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(500).json({ error: err.message || 'Internal server error' });
});

const KEEP_ALIVE_INTERVAL_MS = 10 * 60 * 1000;

function startHealthKeepAlive() {
  const baseUrl = (process.env.KEEP_ALIVE_URL || process.env.RENDER_EXTERNAL_URL || '').replace(
    /\/+$/,
    '',
  );
  if (!baseUrl) return;

  const healthUrl = `${baseUrl}/api/health`;
  const ping = async () => {
    try {
      const res = await fetch(healthUrl);
      if (!res.ok) {
        console.warn(`[keep-alive] Health ping returned ${res.status}`);
      }
    } catch (err) {
      console.warn('[keep-alive] Health ping failed:', err.message);
    }
  };

  setInterval(ping, KEEP_ALIVE_INTERVAL_MS).unref();
  console.log(`[keep-alive] Scheduled every 10m -> ${healthUrl}`);
}

async function start() {
  await connectDB();
  await initCatalogStore();
  app.listen(PORT, () => {
    console.log(`Backend running on http://localhost:${PORT}`);
    startHealthKeepAlive();
  });
}

start();
