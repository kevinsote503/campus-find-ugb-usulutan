/**
 * @file catalogoController.ts
 * @description Controlador CRUD completo con búsqueda interactiva, validaciones estrictas e integridad 3FN
 *              para los catálogos maestros: tipos_usuario, estados y estados_reclamacion.
 */

import { Request, Response } from 'express';
import { Op } from 'sequelize';
import { TipoUsuario, Estado, EstadoReclamacion, Usuario, Objeto, Reclamacion } from '../models';

const REGEX_CATALOGO = /^[a-zA-ZáéíóúÁÉÍÓÚñÑüÜ0-9\s_-]{3,40}$/;

type CatalogoKey = 'tipos-usuario' | 'estados' | 'estados-reclamacion';

function resolverCatalogo(tipo: string) {
  switch (tipo as CatalogoKey) {
    case 'tipos-usuario':
      return {
        model: TipoUsuario as any,
        etiqueta: 'Tipo de Usuario',
        checkRefs: async (id: number) => ({
          count: await Usuario.count({ where: { tipo_usuario_id: id } }),
          entidad: 'usuario(s)',
        }),
      };
    case 'estados':
      return {
        model: Estado as any,
        etiqueta: 'Estado de Objeto',
        checkRefs: async (id: number) => ({
          count: await Objeto.count({ where: { estado_id: id } }),
          entidad: 'objeto(s)',
        }),
      };
    case 'estados-reclamacion':
      return {
        model: EstadoReclamacion as any,
        etiqueta: 'Estado de Reclamación',
        checkRefs: async (id: number) => ({
          count: await Reclamacion.count({ where: { estado_reclamacion_id: id } }),
          entidad: 'reclamación(es)',
        }),
      };
    default:
      return null;
  }
}

/**
 * GET /api/catalogos/:tipo?texto=
 */
export async function listarCatalogo(req: Request, res: Response): Promise<void> {
  try {
    const cfg = resolverCatalogo(req.params.tipo);
    if (!cfg) {
      res.status(404).json({ success: false, mensaje: 'Catálogo no reconocido.' });
      return;
    }

    const { texto } = req.query;
    const where: any = {};
    if (texto && String(texto).trim().length > 0) {
      where.nombre = { [Op.like]: `%${String(texto).trim()}%` };
    }

    const registros = await cfg.model.findAll({
      where,
      order: [['id', 'ASC']],
    });

    res.status(200).json({
      success: true,
      catalogo: req.params.tipo,
      total: registros.length,
      registros,
    });
  } catch (error: any) {
    res.status(500).json({ success: false, mensaje: 'Error al consultar el catálogo.', error: error.message });
  }
}

/**
 * POST /api/catalogos/:tipo
 */
export async function crearCatalogo(req: Request, res: Response): Promise<void> {
  try {
    const cfg = resolverCatalogo(req.params.tipo);
    if (!cfg) {
      res.status(404).json({ success: false, mensaje: 'Catálogo no reconocido.' });
      return;
    }

    const nombre = String(req.body.nombre || '').trim().toLowerCase();
    if (!REGEX_CATALOGO.test(nombre)) {
      res.status(400).json({
        success: false,
        mensaje: `El nombre de ${cfg.etiqueta} debe tener entre 3 y 40 caracteres válidos (letras, números o espacios).`,
      });
      return;
    }

    const existente = await cfg.model.findOne({ where: { nombre } });
    if (existente) {
      res.status(400).json({
        success: false,
        mensaje: `Ya existe un registro de ${cfg.etiqueta} con el nombre "${nombre}".`,
      });
      return;
    }

    const nuevo = await cfg.model.create({ nombre });
    res.status(201).json({
      success: true,
      mensaje: `${cfg.etiqueta} creado correctamente.`,
      registro: nuevo,
    });
  } catch (error: any) {
    res.status(500).json({ success: false, mensaje: 'Error al crear registro de catálogo.', error: error.message });
  }
}

/**
 * PUT /api/catalogos/:tipo/:id
 */
export async function actualizarCatalogo(req: Request, res: Response): Promise<void> {
  try {
    const cfg = resolverCatalogo(req.params.tipo);
    if (!cfg) {
      res.status(404).json({ success: false, mensaje: 'Catálogo no reconocido.' });
      return;
    }

    const registro = await cfg.model.findByPk(req.params.id);
    if (!registro) {
      res.status(404).json({ success: false, mensaje: `${cfg.etiqueta} no encontrado.` });
      return;
    }

    const nombre = String(req.body.nombre || '').trim().toLowerCase();
    if (!REGEX_CATALOGO.test(nombre)) {
      res.status(400).json({
        success: false,
        mensaje: `El nombre de ${cfg.etiqueta} debe tener entre 3 y 40 caracteres válidos.`,
      });
      return;
    }

    const duplicado = await cfg.model.findOne({
      where: {
        nombre,
        id: { [Op.ne]: registro.id },
      },
    });
    if (duplicado) {
      res.status(400).json({
        success: false,
        mensaje: `Ya existe otro registro de ${cfg.etiqueta} con ese nombre.`,
      });
      return;
    }

    registro.nombre = nombre;
    await registro.save();

    res.status(200).json({
      success: true,
      mensaje: `${cfg.etiqueta} actualizado correctamente.`,
      registro,
    });
  } catch (error: any) {
    res.status(500).json({ success: false, mensaje: 'Error al actualizar registro de catálogo.', error: error.message });
  }
}

/**
 * DELETE /api/catalogos/:tipo/:id
 */
export async function eliminarCatalogo(req: Request, res: Response): Promise<void> {
  try {
    const cfg = resolverCatalogo(req.params.tipo);
    if (!cfg) {
      res.status(404).json({ success: false, mensaje: 'Catálogo no reconocido.' });
      return;
    }

    const registro = await cfg.model.findByPk(req.params.id);
    if (!registro) {
      res.status(404).json({ success: false, mensaje: `${cfg.etiqueta} no encontrado.` });
      return;
    }

    const refs = await cfg.checkRefs(registro.id);
    if (refs.count > 0) {
      res.status(400).json({
        success: false,
        mensaje: `Integridad Referencial (3FN): No se puede eliminar "${registro.nombre}" porque está vinculado a ${refs.count} ${refs.entidad}.`,
      });
      return;
    }

    await registro.destroy();
    res.status(200).json({
      success: true,
      mensaje: `${cfg.etiqueta} eliminado correctamente.`,
    });
  } catch (error: any) {
    res.status(500).json({ success: false, mensaje: 'Error al eliminar registro de catálogo.', error: error.message });
  }
}

export default {
  listarCatalogo,
  crearCatalogo,
  actualizarCatalogo,
  eliminarCatalogo,
};
