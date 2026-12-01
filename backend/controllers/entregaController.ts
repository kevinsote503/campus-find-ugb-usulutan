/**
 * @file entregaController.ts
 * @description Controlador CRUD completo con búsqueda interactiva y validaciones para entregas oficiales de objetos recuperados.
 */

import { Response } from 'express';
import { Entrega, Reclamacion, Objeto, Usuario, EstadoReclamacion } from '../models';
import { AuthenticatedRequest } from '../middlewares/authMiddleware';

/**
 * POST /api/entregas
 * Registra formalmente la entrega de un objeto tras la aprobación de la reclamación
 */
export async function registrarEntrega(req: AuthenticatedRequest, res: Response): Promise<void> {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, mensaje: 'No autenticado.' });
      return;
    }

    const { reclamacion_id, observaciones, fecha } = req.body;

    if (!reclamacion_id || isNaN(Number(reclamacion_id))) {
      res.status(400).json({
        success: false,
        mensaje: 'Debe especificar un ID válido de la reclamación aprobada.',
      });
      return;
    }

    const obsLimpias = observaciones ? String(observaciones).trim() : '';
    if (obsLimpias.length < 10 || obsLimpias.length > 500) {
      res.status(400).json({
        success: false,
        mensaje: 'Las observaciones del acta de entrega deben tener entre 10 y 500 caracteres.',
      });
      return;
    }

    let fechaValidada = new Date();
    if (fecha) {
      const parsed = new Date(fecha);
      if (isNaN(parsed.getTime())) {
        res.status(400).json({ success: false, mensaje: 'Formato de fecha de entrega inválido.' });
        return;
      }
      fechaValidada = parsed;
    }

    const reclamacion = await Reclamacion.findByPk(reclamacion_id, {
      include: [{ model: Objeto, as: 'objeto' }],
    });

    if (!reclamacion) {
      res.status(404).json({ success: false, mensaje: 'Reclamación no encontrada.' });
      return;
    }

    // Verificar si ya existe una entrega registrada para esta reclamación (relación 1:1)
    const entregaExistente = await Entrega.findOne({ where: { reclamacion_id: Number(reclamacion_id) } });
    if (entregaExistente) {
      res.status(400).json({
        success: false,
        mensaje: 'Ya existe un acta de entrega registrada para esta reclamación (relación 1:1 en 3FN).',
      });
      return;
    }

    // Asegurar que la reclamación esté aprobada (estado 2)
    if (reclamacion.estado_reclamacion_id !== 2) {
      reclamacion.estado_reclamacion_id = 2;
      await reclamacion.save();
    }

    // Crear registro de entrega
    const nuevaEntrega = await Entrega.create({
      reclamacion_id: Number(reclamacion_id),
      fecha: fechaValidada,
      observaciones: obsLimpias,
    });

    // Actualizar el estado del objeto a 'recuperado' (id 3)
    if (reclamacion.objeto_id) {
      await Objeto.update({ estado_id: 3 }, { where: { id: reclamacion.objeto_id } });
    }

    const entregaCompleta = await Entrega.findByPk(nuevaEntrega.id, {
      include: [
        {
          model: Reclamacion,
          as: 'reclamacion',
          include: [
            { model: Objeto, as: 'objeto' },
            { model: Usuario, as: 'usuario', attributes: ['id', 'nombre', 'correo', 'telefono'] },
          ],
        },
      ],
    });

    res.status(201).json({
      success: true,
      mensaje: 'Acta de entrega registrada con éxito. El objeto ha sido marcado como recuperado.',
      entrega: entregaCompleta,
    });
  } catch (error: any) {
    console.error('Error al registrar entrega:', error);
    res.status(500).json({ success: false, mensaje: 'Error al registrar la entrega.', error: error.message });
  }
}

/**
 * GET /api/entregas?texto=
 * Lista el historial de entregas efectuadas con búsqueda interactiva
 */
export async function listarEntregas(req: AuthenticatedRequest, res: Response): Promise<void> {
  try {
    const texto = String(req.query.texto || '').trim().toLowerCase();

    const entregas = await Entrega.findAll({
      include: [
        {
          model: Reclamacion,
          as: 'reclamacion',
          include: [
            { model: Objeto, as: 'objeto' },
            { model: Usuario, as: 'usuario', attributes: ['id', 'nombre', 'correo', 'telefono'] },
            { model: EstadoReclamacion, as: 'estado_reclamacion' },
          ],
        },
      ],
      order: [['fecha', 'DESC']],
    });

    const filtradas = texto
      ? entregas.filter((e: any) => {
          const obs = (e.observaciones || '').toLowerCase();
          const tit = (e.reclamacion?.objeto?.titulo || '').toLowerCase();
          const usr = (e.reclamacion?.usuario?.nombre || '').toLowerCase();
          const correo = (e.reclamacion?.usuario?.correo || '').toLowerCase();
          return obs.includes(texto) || tit.includes(texto) || usr.includes(texto) || correo.includes(texto) || String(e.id) === texto;
        })
      : entregas;

    res.status(200).json({
      success: true,
      total: filtradas.length,
      entregas: filtradas,
    });
  } catch (error: any) {
    res.status(500).json({ success: false, mensaje: 'Error al listar entregas.', error: error.message });
  }
}

/**
 * PUT /api/entregas/:id
 * Actualiza la fecha u observaciones de un acta de entrega existente (solo admin)
 */
export async function actualizarEntrega(req: AuthenticatedRequest, res: Response): Promise<void> {
  try {
    const entrega = await Entrega.findByPk(req.params.id);
    if (!entrega) {
      res.status(404).json({ success: false, mensaje: 'Acta de entrega no encontrada.' });
      return;
    }

    const { fecha, observaciones } = req.body;

    if (observaciones !== undefined) {
      const obsLimpias = String(observaciones).trim();
      if (obsLimpias.length < 10 || obsLimpias.length > 500) {
        res.status(400).json({
          success: false,
          mensaje: 'Las observaciones deben contener entre 10 y 500 caracteres.',
        });
        return;
      }
      entrega.observaciones = obsLimpias;
    }

    if (fecha !== undefined && String(fecha).trim().length > 0) {
      const parsed = new Date(fecha);
      if (isNaN(parsed.getTime())) {
        res.status(400).json({ success: false, mensaje: 'La fecha de entrega proporcionada no es válida.' });
        return;
      }
      entrega.fecha = parsed;
    }

    await entrega.save();

    const actualizada = await Entrega.findByPk(entrega.id, {
      include: [
        {
          model: Reclamacion,
          as: 'reclamacion',
          include: [
            { model: Objeto, as: 'objeto' },
            { model: Usuario, as: 'usuario', attributes: ['id', 'nombre', 'correo', 'telefono'] },
          ],
        },
      ],
    });

    res.status(200).json({
      success: true,
      mensaje: 'Acta de entrega actualizada correctamente.',
      entrega: actualizada,
    });
  } catch (error: any) {
    res.status(500).json({ success: false, mensaje: 'Error al actualizar el acta de entrega.', error: error.message });
  }
}

/**
 * DELETE /api/entregas/:id
 * Elimina un acta de entrega (solo admin)
 */
export async function eliminarEntrega(req: AuthenticatedRequest, res: Response): Promise<void> {
  try {
    const entrega = await Entrega.findByPk(req.params.id);
    if (!entrega) {
      res.status(404).json({ success: false, mensaje: 'Acta de entrega no encontrada.' });
      return;
    }

    await entrega.destroy();
    res.status(200).json({
      success: true,
      mensaje: 'Acta de entrega eliminada correctamente.',
    });
  } catch (error: any) {
    res.status(500).json({ success: false, mensaje: 'Error al eliminar el acta de entrega.', error: error.message });
  }
}

export default {
  registrarEntrega,
  listarEntregas,
  actualizarEntrega,
  eliminarEntrega,
};
