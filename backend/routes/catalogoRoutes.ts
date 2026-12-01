/**
 * @file catalogoRoutes.ts
 * @description Rutas RESTful CRUD para catálogos maestros 3FN (tipos-usuario, estados, estados-reclamacion).
 */

import { Router } from 'express';
import {
  listarCatalogo,
  crearCatalogo,
  actualizarCatalogo,
  eliminarCatalogo,
} from '../controllers/catalogoController';
import { authenticateJWT, requireAdmin } from '../middlewares/authMiddleware';

const router = Router();

router.get('/:tipo', listarCatalogo as any);
router.post('/:tipo', authenticateJWT as any, requireAdmin as any, crearCatalogo as any);
router.put('/:tipo/:id', authenticateJWT as any, requireAdmin as any, actualizarCatalogo as any);
router.delete('/:tipo/:id', authenticateJWT as any, requireAdmin as any, eliminarCatalogo as any);

export default router;
