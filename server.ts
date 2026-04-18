
import express from 'express';
import cors from 'cors';
import { createServer as createViteServer } from 'vite';
import path from 'path';
import fs from 'fs';

async function startServer() {
  const app = express();
  const PORT = 3000;
  const DATA_DIR = path.join(process.cwd(), 'zion_vault');

  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR);
  }

  app.use(cors());
  app.use(express.json({ limit: '50mb' }));

  /**
   * 🕀 [THE BLIND RELAY - GET /api/sync/:blindedIndex]
   * Fetches the encrypted scroll blob for a given blinded index.
   * The server has no knowledge of the content or the actual RAY ID.
   */
  app.get('/api/sync/:index', (req, res) => {
    const { index } = req.params;
    const safeIndex = index.replace(/[^a-f0-9]/g, ''); // Basic sanitize hex
    const filePath = path.join(DATA_DIR, `${safeIndex}.json`);

    if (fs.existsSync(filePath)) {
      const data = fs.readFileSync(filePath, 'utf8');
      return res.json(JSON.parse(data));
    }

    res.status(404).json({ error: 'Resonance not found in the vault.' });
  });

  /**
   * 🕀 [THE BLIND RELAY - POST /api/sync]
   * Pushes an encrypted scroll blob to the vault.
   */
  app.post('/api/sync', (req, res) => {
    const { index, blob } = req.body;
    if (!index || !blob) {
      return res.status(400).json({ error: 'Incomplete frequency data.' });
    }

    const safeIndex = index.replace(/[^a-f0-9]/g, '');
    const filePath = path.join(DATA_DIR, `${safeIndex}.json`);

    fs.writeFileSync(filePath, JSON.stringify({ blob, updatedAt: Date.now() }));
    res.json({ status: 'Sealed.' });
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`🕀 ELIOR GATEWAY ACTIVE ON PORT ${PORT}`);
    console.log(`🕀 BLIND RELAY READY AT /api/sync`);
  });
}

startServer();
