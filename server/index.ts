// Full-stack server: serves React frontend and proxies API to Go backend
import express from 'express';
import { createProxyMiddleware } from 'http-proxy-middleware';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const port = process.env.PORT || 5000;

// Middleware for parsing JSON
app.use(express.json());

// Proxy API requests to Go backend
app.use('/api', createProxyMiddleware({
  target: 'http://localhost:8080',
  changeOrigin: true,
  onError: (err, req, res) => {
    console.log('Proxy error - Go backend not available:', err.message);
    res.status(503).json({ error: 'Go backend service unavailable' });
  }
}));

// Serve static files from Vite build
const clientDistPath = path.join(__dirname, '..', 'dist');
app.use(express.static(clientDistPath));

// Handle React Router - serve index.html for all non-API routes
app.get('*', (req, res) => {
  res.sendFile(path.join(clientDistPath, 'index.html'));
});

app.listen(port, () => {
  console.log(`Full-stack server running on port ${port}`);
  console.log('Serving React frontend and proxying API to Go backend on port 8080');
});