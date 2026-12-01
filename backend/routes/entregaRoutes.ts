/**
 * @file entregaRoutes.ts
 * @description Rutas CRUD completas para el registro, consulta, edición y eliminación de entregas oficiales.
 */

import { Router } from 'express';
import {
  registrarEntrega,
  listarEntregas,
  actualizarEntrega,
  eliminarEntrega,
} from '../controllers/entregaController';
import { authenticateJWT, requireAdmin } from '../middlewares/authMiddleware';

const router = Router();

// GET /api/entregas?texto=
router.get('/', authenticateJWT as any, listarEntregas as any);

// POST /api/entregas
router.post('/', authenticateJWT as any, requireAdmin as any, registrarEntrega as any);

// PUT /api/entregas/:id
router.put('/:id', authenticateJWT as any, requireAdmin as any, actualizarEntrega as any);

// DELETE /api/entregas/:id
router.delete('/:id', authenticateJWT as any, requireAdmin as any, eliminarEntrega as any);

export default router;
