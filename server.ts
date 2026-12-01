/**
 * @file server.ts
 * @description Servidor central Node.js con Express, Base de Datos SQLite (3FN) y Frontend Modular en HTML5 + CSS3 + JS Puro.
 */

import express from 'express';
import cors from 'cors';
import path from 'path';
import dotenv from 'dotenv';
import apiRoutes from './backend/routes';
import { runSeed } from './backend/database/seed';

dotenv.config();

async function startServer() {
  const app = express();
  const PORT = Number(process.env.PORT) || 3000;

  // Middlewares globales para manejo de peticiones y CORS (compatible también con Live Server en puerto 5500)
  app.use(cors());
  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));

  // Inicializar base de datos SQLite y sembrar datos iniciales con coordenadas reales de UGB Usulután
  try {
    await runSeed(false);
  } catch (error) {
    console.error('Advertencia al inicializar SQLite:', error);
  }

  // Rutas de la API RESTful (/api/*)
  app.use('/api', apiRoutes);
  app.use('/api/*', (_req, res) => {
    res.status(404).json({ success: false, mensaje: 'Endpoint de API no encontrado.' });
  });

  // Servir únicamente los directorios públicos del frontend modular (HTML + CSS + JS puro)
  const rootDir = process.cwd();
  app.use('/css', express.static(path.join(rootDir, 'css')));
  app.use('/js', express.static(path.join(rootDir, 'js')));
  app.use('/pages', express.static(path.join(rootDir, 'pages')));

  app.get(['/', '/index.html'], (_req, res) => {
    res.sendFile(path.join(rootDir, 'index.html'));
  });

  app.get('*', (_req, res) => {
    res.sendFile(path.join(rootDir, 'index.html'));
  });

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`🚀 Servidor Campus Find UGB Usulután (HTML + CSS + JS + SQLite 3FN) activo en http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Error fatal al arrancar el servidor:', err);
  process.exit(1);
});
