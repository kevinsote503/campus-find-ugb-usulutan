/**
 * @file crud.js
 * @description Centro CRUD Integral 3FN de Campus Find Usulután.
 *              Cubre los 6 Formularios Básicos (Ubicaciones, Categorías, Usuarios, Tipos de Usuario,
 *              Estados de Objeto, Estados de Reclamación), los 3 Formularios Intermedios completos
 *              (Objetos, Reclamaciones y Entregas Oficiales) con búsqueda interactiva en vivo,
 *              validaciones estrictas por campo, exportación CSV, impresión de Actas Oficiales
 *              y documentación de equivalencia técnica con C# / ASP.NET Core + Entity Framework Core.
 */

(function () {
  'use strict';

  let tabActual = 'ubicaciones';
  let editId = null;
  let searchTimer = null;

  // Estado de búsqueda independiente por pestaña
  const filtros = {
    ubicaciones: { texto: '' },
    categorias: { texto: '' },
    usuarios: { texto: '', rol: 'todos' },
    'tipos-usuario': { texto: '' },
    estados: { texto: '' },
    'estados-reclamacion': { texto: '' },
    objetos: { texto: '', categoria: 'todas', estado: 'todos' },
    reclamaciones: { texto: '', estado: 'todos' },
    entregas: { texto: '' },
  };

  function esc(str) {
    return window.CampusFindLayout.escapeHtml(str);
  }

  function formatFecha(fechaStr) {
    if (!fechaStr) return '—';
    try {
      return new Date(fechaStr).toLocaleDateString('es-ES', { day: '2-digit', month: 'short', year: 'numeric' });
    } catch {
      return String(fechaStr);
    }
  }

  function formatInputDate(fechaStr) {
    if (!fechaStr) return new Date().toISOString().split('T')[0];
    try {
      return new Date(fechaStr).toISOString().split('T')[0];
    } catch {
      return new Date().toISOString().split('T')[0];
    }
  }

  function exportarCSV(nombreArchivo, encabezados, filas) {
    const limpiar = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
    const csv = [encabezados.map(limpiar).join(','), ...filas.map((f) => f.map(limpiar).join(','))].join('\r\n');
    const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${nombreArchivo}-${new Date().toISOString().split('T')[0]}.csv`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    window.CampusFindLayout.showToast(`Archivo ${nombreArchivo}.csv exportado.`, 'success');
  }

  function imprimirActaEntrega(ent) {
    const win = window.open('', '_blank', 'width=820,height=680');
    if (!win) {
      window.CampusFindLayout.showToast('Permite ventanas emergentes para imprimir el acta.', 'info');
      return;
    }
    const obj = ent.reclamacion?.objeto;
    const usr = ent.reclamacion?.usuario;
    win.document.write(`
      <!doctype html>
      <html lang="es">
      <head>
        <meta charset="UTF-8" />
        <title>Acta Oficial de Entrega #${ent.id} - Campus Find UGB Usulután</title>
        <style>
          body { font-family: 'Segoe UI', Arial, sans-serif; color: #0f172a; margin: 36px; line-height: 1.5; }
          .header { border-bottom: 3px solid #1d4ed8; padding-bottom: 14px; margin-bottom: 24px; display: flex; justify-content: space-between; align-items: center; }
          .badge { background: #eff6ff; color: #1d4ed8; border: 1px solid #bfdbfe; padding: 4px 10px; border-radius: 999px; font-size: 12px; font-weight: 700; }
          .box { border: 1px solid #cbd5e1; border-radius: 10px; padding: 16px; margin-bottom: 16px; background: #f8fafc; }
          .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
          .label { font-size: 11px; text-transform: uppercase; color: #64748b; font-weight: 700; }
          .val { font-size: 14px; font-weight: 600; margin-top: 2px; }
          .firmas { display: grid; grid-template-columns: 1fr 1fr; gap: 40px; margin-top: 64px; text-align: center; }
          .linea { border-top: 1px solid #334155; padding-top: 8px; font-size: 12px; color: #475569; }
          @media print { .no-print { display: none; } }
        </style>
      </head>
      <body>
        <div class="header">
          <div>
            <h1 style="margin:0;font-size:20px;color:#1e3a8a">ACTA OFICIAL DE ENTREGA DE OBJETO</h1>
            <p style="margin:4px 0 0;font-size:12px;color:#475569">Campus Find — Universidad Gerardo Barrios (UGB) • Sede Regional Usulután</p>
          </div>
          <span class="badge">ACTA N.º ${String(ent.id).padStart(5, '0')}</span>
        </div>
        <div class="box grid">
          <div><div class="label">Fecha de Entrega</div><div class="val">${esc(formatFecha(ent.fecha))}</div></div>
          <div><div class="label">Reclamación Asociada</div><div class="val">Solicitud #${ent.reclamacion_id}</div></div>
          <div><div class="label">Objeto Recuperado</div><div class="val">${esc(obj?.titulo || 'Objeto registrado')}</div></div>
          <div><div class="label">Propietario / Receptor</div><div class="val">${esc(usr?.nombre || 'Miembro Universitario')} (${esc(usr?.correo || '')})</div></div>
        </div>
        <div class="box">
          <div class="label">Observaciones de Seguridad y Vigilancia</div>
          <p style="margin:6px 0 0;font-size:14px">${esc(ent.observaciones)}</p>
        </div>
        <p style="font-size:12px;color:#475569">
          Mediante la presente acta, la Oficina de Seguridad y Vigilancia del Campus Regional Usulután hace constar la devolución formal del objeto descrito, tras validar las evidencias de propiedad registradas en el sistema Campus Find (Base de Datos 3FN).
        </p>
        <div class="firmas">
          <div class="linea">Firma del Propietario / Receptor<br/>${esc(usr?.nombre || '')}</div>
          <div class="linea">Firma y Sello de Vigilancia / Administración<br/>Campus Regional UGB Usulután</div>
        </div>
        <div class="no-print" style="margin-top:32px;text-align:center">
          <button onclick="window.print()" style="background:#1d4ed8;color:#fff;border:none;padding:10px 20px;border-radius:8px;font-weight:700;cursor:pointer">🖨️ Imprimir / Guardar PDF</button>
        </div>
      </body>
      </html>
    `);
    win.document.close();
  }

  function renderTabs() {
    const basicos = [
      { id: 'ubicaciones', label: '📍 Ubicaciones GPS' },
      { id: 'categorias', label: '🏷️ Categorías' },
      { id: 'usuarios', label: '👥 Usuarios' },
      { id: 'tipos-usuario', label: '🎭 Tipos Usuario' },
      { id: 'estados', label: '🔄 Estados Objeto' },
      { id: 'estados-reclamacion', label: '📌 Estados Reclamo' },
    ];

    const intermedios = [
      { id: 'objetos', label: '📦 Objetos (FK x4)' },
      { id: 'reclamaciones', label: '📋 Reclamaciones (FK x3)' },
      { id: 'entregas', label: '🧾 Entregas / Actas (1:1)' },
    ];

    const arquitectura = [{ id: 'esquema', label: '📐 Esquema 3FN + Equivalencia C# / EF Core' }];

    const renderGroup = (titulo, colorBadge, items) => `
      <div class="space-y-1.5">
        <p class="text-[10px] font-extrabold uppercase tracking-wider ${colorBadge}">${titulo}</p>
        <div class="flex flex-wrap gap-1.5">
          ${items
            .map(
              (t) => `
            <button
              type="button"
              data-crud-tab="${t.id}"
              class="btn-crud-tab px-3 py-2 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                tabActual === t.id
                  ? 'bg-indigo-700 text-white border-indigo-700 shadow-xs'
                  : 'bg-white text-slate-700 border-slate-200 hover:border-indigo-300 hover:bg-indigo-50/40'
              }"
            >
              ${t.label}
            </button>
          `
            )
            .join('')}
        </div>
      </div>
    `;

    return `
      <div class="p-4 bg-white rounded-2xl border border-slate-200 shadow-xs space-y-3">
        ${renderGroup('Formularios Básicos — Catálogos y Maestros (6 CRUD Completos)', 'text-blue-700', basicos)}
        <div class="border-t border-slate-100 pt-3 flex flex-col lg:flex-row lg:items-start justify-between gap-3">
          ${renderGroup('3 Formularios Intermedios — Tablas Transaccionales con Claves Foráneas', 'text-emerald-700', intermedios)}
          ${renderGroup('Documentación 3FN & C# / EF Core', 'text-purple-700', arquitectura)}
        </div>
      </div>
    `;
  }

  function bindSearchDebounced(inputEl, stateObj, key, reloadFn) {
    inputEl.addEventListener('input', (e) => {
      stateObj[key] = e.target.value;
      clearTimeout(searchTimer);
      searchTimer = setTimeout(reloadFn, 200);
    });
  }

  async function cargarTab() {
    const root = document.getElementById('crud-root');

    if (!window.CampusFindLayout.esAdminActual()) {
      root.innerHTML = `
        <div class="p-12 text-center bg-white rounded-3xl border border-slate-200 space-y-4">
          <div class="w-12 h-12 rounded-2xl bg-indigo-50 text-indigo-700 flex items-center justify-center mx-auto">
            <i data-lucide="database" class="w-6 h-6"></i>
          </div>
          <h2 class="text-lg font-extrabold text-slate-900">Acceso exclusivo para Administradores</h2>
          <p class="text-xs sm:text-sm text-slate-500 max-w-md mx-auto">
            Inicia sesión con <code class="font-mono font-bold">admin@campusfind.edu</code> para administrar los 9 mantenimientos CRUD normalizados en 3FN.
          </p>
          <button id="btn-crud-login" type="button" class="px-5 py-2.5 rounded-xl bg-indigo-700 hover:bg-indigo-800 text-white text-xs sm:text-sm font-bold cursor-pointer">
            Iniciar Sesión como Administrador
          </button>
        </div>
      `;
      document.getElementById('btn-crud-login').addEventListener('click', () => window.CampusFindLayout.abrirModalAuth());
      window.CampusFindLayout.refreshIcons();
      return;
    }

    root.innerHTML = `
      <div class="space-y-5">
        ${renderTabs()}
        <div id="crud-panel-body" class="bg-white rounded-3xl border border-slate-200 shadow-xs p-5 sm:p-6">
          <div class="p-8 text-center text-slate-400 text-sm">Cargando registros de SQLite...</div>
        </div>
      </div>
    `;

    root.querySelectorAll('.btn-crud-tab').forEach((btn) => {
      btn.addEventListener('click', () => {
        tabActual = btn.getAttribute('data-crud-tab');
        editId = null;
        cargarTab();
      });
    });

    const panel = document.getElementById('crud-panel-body');

    try {
      if (tabActual === 'ubicaciones') await renderUbicaciones(panel);
      else if (tabActual === 'categorias') await renderCategorias(panel);
      else if (tabActual === 'usuarios') await renderUsuarios(panel);
      else if (['tipos-usuario', 'estados', 'estados-reclamacion'].includes(tabActual)) await renderCatalogoGenerico(panel, tabActual);
      else if (tabActual === 'objetos') await renderObjetos(panel);
      else if (tabActual === 'reclamaciones') await renderReclamaciones(panel);
      else if (tabActual === 'entregas') await renderEntregas(panel);
      else await renderEsquema(panel);
    } catch (err) {
      panel.innerHTML = `<div class="p-6 text-center text-rose-700 text-sm font-semibold">${esc(err.message)}</div>`;
    }

    window.CampusFindLayout.refreshIcons();
  }

  // =========================================================================
  // 1. BÁSICO: UBICACIONES GPS (CRUD + BÚSQUEDA + VALIDACIÓN)
  // =========================================================================
  async function renderUbicaciones(panel) {
    panel.innerHTML = `
      <div class="space-y-5">
        <div class="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 class="font-extrabold text-base sm:text-lg text-slate-900">Ubicaciones Geolocalizadas en Usulután (<span id="ubi-count">0</span>)</h2>
            <p class="text-xs text-slate-500">Formulario Básico 1/6 • Tabla <code class="font-mono">ubicaciones</code> con coordenadas GPS y búsqueda interactiva</p>
          </div>
          <div class="flex flex-wrap items-center gap-2">
            <input id="search-ubi" type="search" value="${esc(filtros.ubicaciones.texto)}" placeholder="🔍 Buscar edificio, salón o referencia..." class="text-xs px-3 py-2 rounded-xl border border-slate-300 outline-none focus:border-indigo-700 w-60" />
            <button id="btn-clear-search-ubi" type="button" class="px-3 py-2 rounded-xl border border-slate-200 hover:bg-slate-100 text-xs font-semibold text-slate-600 cursor-pointer">Limpiar</button>
            <button id="btn-csv-ubi" type="button" class="px-3 py-2 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 text-xs font-bold cursor-pointer">⬇ CSV</button>
          </div>
        </div>

        <form id="form-crud-ubi" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-2.5 p-4 rounded-2xl bg-slate-50 border border-slate-200">
          <div>
            <input id="ubi-edificio" type="text" required minlength="2" maxlength="50" data-error="err-ubi-ed" placeholder="Edificio / Zona *" class="w-full text-xs px-3 py-2 rounded-xl border border-slate-300 bg-white outline-none" />
            <div id="err-ubi-ed" class="field-error-msg">Mín. 2 caracteres</div>
          </div>
          <div>
            <input id="ubi-nombre" type="text" required minlength="3" maxlength="100" data-error="err-ubi-nom" placeholder="Salón o Espacio *" class="w-full text-xs px-3 py-2 rounded-xl border border-slate-300 bg-white outline-none" />
            <div id="err-ubi-nom" class="field-error-msg">Mín. 3 caracteres</div>
          </div>
          <div>
            <input id="ubi-lat" type="number" step="any" min="-90" max="90" required value="13.34212" data-error="err-ubi-lat" placeholder="Latitud *" class="w-full text-xs px-3 py-2 rounded-xl border border-slate-300 bg-white outline-none font-mono" />
            <div id="err-ubi-lat" class="field-error-msg">Latitud entre -90 y 90</div>
          </div>
          <div>
            <input id="ubi-lng" type="number" step="any" min="-180" max="180" required value="-88.41797" data-error="err-ubi-lng" placeholder="Longitud *" class="w-full text-xs px-3 py-2 rounded-xl border border-slate-300 bg-white outline-none font-mono" />
            <div id="err-ubi-lng" class="field-error-msg">Longitud entre -180 y 180</div>
          </div>
          <div>
            <input id="ubi-desc" type="text" maxlength="255" placeholder="Referencia (opcional)" class="w-full text-xs px-3 py-2 rounded-xl border border-slate-300 bg-white outline-none" />
          </div>
          <div class="flex gap-1.5 items-start">
            <button id="btn-save-ubi" type="submit" class="flex-1 px-3 py-2 rounded-xl bg-indigo-700 hover:bg-indigo-800 text-white text-xs font-bold cursor-pointer">Guardar</button>
            <button id="btn-cancel-ubi" type="button" style="display:none" class="px-2.5 py-2 rounded-xl bg-slate-200 hover:bg-slate-300 text-slate-700 text-xs font-bold cursor-pointer">✕</button>
          </div>
        </form>

        <div class="overflow-x-auto">
          <table class="w-full text-left border-collapse text-xs sm:text-sm">
            <thead>
              <tr class="bg-slate-50 border-b border-slate-200 text-[11px] uppercase text-slate-500">
                <th class="py-2.5 px-3">ID</th>
                <th class="py-2.5 px-3">Edificio</th>
                <th class="py-2.5 px-3">Espacio</th>
                <th class="py-2.5 px-3">Coordenadas GPS</th>
                <th class="py-2.5 px-3 text-right">Acciones</th>
              </tr>
            </thead>
            <tbody id="tbody-ubi" class="divide-y divide-slate-100"></tbody>
          </table>
        </div>
      </div>
    `;

    const form = document.getElementById('form-crud-ubi');
    window.CampusFindLayout.initFormValidation(form);
    let ultimosDatos = [];

    const cargarLista = async () => {
      const res = await window.CampusFindAPI.ubicaciones.listar({ texto: filtros.ubicaciones.texto || undefined });
      ultimosDatos = res.ubicaciones || [];
      document.getElementById('ubi-count').textContent = String(ultimosDatos.length);
      const tbody = document.getElementById('tbody-ubi');
      tbody.innerHTML = '';
      if (ultimosDatos.length === 0) {
        tbody.innerHTML = `<tr><td colspan="5" class="py-8 text-center text-slate-400">No se encontraron ubicaciones con ese criterio.</td></tr>`;
        return;
      }
      ultimosDatos.forEach((u) => {
        const tr = document.createElement('tr');
        tr.className = 'hover:bg-slate-50/70';
        tr.innerHTML = `
          <td class="py-2.5 px-3 font-mono text-xs text-slate-400">#${u.id}</td>
          <td class="py-2.5 px-3 font-bold text-slate-900">${esc(u.edificio)}</td>
          <td class="py-2.5 px-3">
            <p class="font-medium text-slate-800">${esc(u.nombre)}</p>
            ${u.descripcion ? `<p class="text-[11px] text-slate-400">${esc(u.descripcion)}</p>` : ''}
          </td>
          <td class="py-2.5 px-3 font-mono text-xs text-blue-700">${Number(u.latitud ?? 13.34212).toFixed(5)}, ${Number(u.longitud ?? -88.41797).toFixed(5)}</td>
          <td class="py-2.5 px-3 text-right space-x-1.5">
            <button type="button" class="btn-edit px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-indigo-50 text-indigo-700 text-xs font-bold cursor-pointer">Editar</button>
            <button type="button" class="btn-del px-2.5 py-1 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-bold cursor-pointer">Eliminar</button>
          </td>
        `;
        tr.querySelector('.btn-edit').addEventListener('click', () => {
          editId = u.id;
          document.getElementById('ubi-edificio').value = u.edificio || '';
          document.getElementById('ubi-nombre').value = u.nombre || '';
          document.getElementById('ubi-lat').value = u.latitud ?? 13.34212;
          document.getElementById('ubi-lng').value = u.longitud ?? -88.41797;
          document.getElementById('ubi-desc').value = u.descripcion || '';
          document.getElementById('btn-save-ubi').textContent = 'Actualizar #' + u.id;
          document.getElementById('btn-cancel-ubi').style.display = 'inline-block';
        });
        tr.querySelector('.btn-del').addEventListener('click', () => {
          window.CampusFindLayout.abrirModalConfirmacion({
            titulo: 'Eliminar ubicación',
            mensaje: `¿Deseas eliminar "${u.edificio} — ${u.nombre}"?`,
            onConfirmar: async () => {
              try {
                await window.CampusFindAPI.ubicaciones.eliminar(u.id);
                window.CampusFindLayout.showToast('Ubicación eliminada.', 'success');
                cargarLista();
              } catch (err) {
                window.CampusFindLayout.showToast(err.message, 'error');
              }
            },
          });
        });
        tbody.appendChild(tr);
      });
    };

    const resetForm = () => {
      editId = null;
      form.reset();
      document.getElementById('ubi-lat').value = '13.34212';
      document.getElementById('ubi-lng').value = '-88.41797';
      document.getElementById('btn-save-ubi').textContent = 'Guardar';
      document.getElementById('btn-cancel-ubi').style.display = 'none';
    };

    document.getElementById('btn-cancel-ubi').addEventListener('click', resetForm);
    bindSearchDebounced(document.getElementById('search-ubi'), filtros.ubicaciones, 'texto', cargarLista);
    document.getElementById('btn-clear-search-ubi').addEventListener('click', () => {
      filtros.ubicaciones.texto = '';
      document.getElementById('search-ubi').value = '';
      cargarLista();
    });
    document.getElementById('btn-csv-ubi').addEventListener('click', () => {
      exportarCSV(
        'ubicaciones-usulutan',
        ['ID', 'Edificio', 'Nombre', 'Descripcion', 'Latitud', 'Longitud'],
        ultimosDatos.map((u) => [u.id, u.edificio, u.nombre, u.descripcion, u.latitud, u.longitud])
      );
    });

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const data = {
        edificio: document.getElementById('ubi-edificio').value.trim(),
        nombre: document.getElementById('ubi-nombre').value.trim(),
        latitud: Number(document.getElementById('ubi-lat').value),
        longitud: Number(document.getElementById('ubi-lng').value),
        descripcion: document.getElementById('ubi-desc').value.trim(),
      };
      try {
        if (editId) {
          await window.CampusFindAPI.ubicaciones.actualizar(editId, data);
          window.CampusFindLayout.showToast('Ubicación actualizada.', 'success');
        } else {
          await window.CampusFindAPI.ubicaciones.crear(data);
          window.CampusFindLayout.showToast('Ubicación registrada.', 'success');
        }
        resetForm();
        cargarLista();
      } catch (err) {
        window.CampusFindLayout.showToast(err.message, 'error');
      }
    });

    await cargarLista();
  }

  // =========================================================================
  // 2. BÁSICO: CATEGORÍAS (CRUD + BÚSQUEDA + VALIDACIÓN)
  // =========================================================================
  async function renderCategorias(panel) {
    panel.innerHTML = `
      <div class="space-y-5">
        <div class="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 class="font-extrabold text-base sm:text-lg text-slate-900">Catálogo de Categorías (<span id="cat-count">0</span>)</h2>
            <p class="text-xs text-slate-500">Formulario Básico 2/6 • Tabla <code class="font-mono">categorias</code> con búsqueda interactiva y protección 3FN</p>
          </div>
          <div class="flex flex-wrap items-center gap-2">
            <input id="search-cat" type="search" value="${esc(filtros.categorias.texto)}" placeholder="🔍 Buscar categoría..." class="text-xs px-3 py-2 rounded-xl border border-slate-300 outline-none focus:border-indigo-700 w-56" />
            <button id="btn-clear-search-cat" type="button" class="px-3 py-2 rounded-xl border border-slate-200 hover:bg-slate-100 text-xs font-semibold text-slate-600 cursor-pointer">Limpiar</button>
            <button id="btn-csv-cat" type="button" class="px-3 py-2 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 text-xs font-bold cursor-pointer">⬇ CSV</button>
          </div>
        </div>

        <form id="form-crud-cat" class="flex flex-wrap items-start gap-2.5 p-4 rounded-2xl bg-slate-50 border border-slate-200 max-w-xl">
          <div class="flex-1 min-w-[220px]">
            <input id="cat-nombre" type="text" required minlength="3" maxlength="50" data-error="err-cat-nom" placeholder="Nombre de categoría (3-50 caracteres) *" class="w-full text-xs sm:text-sm px-3.5 py-2 rounded-xl border border-slate-300 bg-white outline-none focus:border-indigo-700" />
            <div id="err-cat-nom" class="field-error-msg">Ingresa entre 3 y 50 caracteres.</div>
          </div>
          <button id="btn-save-cat" type="submit" class="px-4 py-2 rounded-xl bg-indigo-700 hover:bg-indigo-800 text-white text-xs sm:text-sm font-bold cursor-pointer">Crear Categoría</button>
          <button id="btn-cancel-cat" type="button" style="display:none" class="px-3 py-2 rounded-xl bg-slate-200 hover:bg-slate-300 text-slate-700 text-xs font-bold cursor-pointer">Cancelar</button>
        </form>

        <div class="overflow-x-auto">
          <table class="w-full text-left border-collapse text-xs sm:text-sm">
            <thead>
              <tr class="bg-slate-50 border-b border-slate-200 text-[11px] uppercase text-slate-500">
                <th class="py-2.5 px-3">ID</th>
                <th class="py-2.5 px-3">Nombre</th>
                <th class="py-2.5 px-3 text-right">Acciones</th>
              </tr>
            </thead>
            <tbody id="tbody-cat" class="divide-y divide-slate-100"></tbody>
          </table>
        </div>
      </div>
    `;

    const form = document.getElementById('form-crud-cat');
    window.CampusFindLayout.initFormValidation(form);
    let ultimosDatos = [];

    const cargarLista = async () => {
      const res = await window.CampusFindAPI.categorias.listar(filtros.categorias.texto || undefined);
      ultimosDatos = res.categorias || [];
      document.getElementById('cat-count').textContent = String(ultimosDatos.length);
      const tbody = document.getElementById('tbody-cat');
      tbody.innerHTML = '';
      if (ultimosDatos.length === 0) {
        tbody.innerHTML = `<tr><td colspan="3" class="py-8 text-center text-slate-400">No se hallaron categorías.</td></tr>`;
        return;
      }
      ultimosDatos.forEach((c) => {
        const tr = document.createElement('tr');
        tr.className = 'hover:bg-slate-50/70';
        tr.innerHTML = `
          <td class="py-2.5 px-3 font-mono text-xs text-slate-400">#${c.id}</td>
          <td class="py-2.5 px-3 font-bold text-slate-900">${esc(c.nombre)}</td>
          <td class="py-2.5 px-3 text-right space-x-1.5">
            <button type="button" class="btn-edit px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-indigo-50 text-indigo-700 text-xs font-bold cursor-pointer">Editar</button>
            <button type="button" class="btn-del px-2.5 py-1 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-bold cursor-pointer">Eliminar</button>
          </td>
        `;
        tr.querySelector('.btn-edit').addEventListener('click', () => {
          editId = c.id;
          document.getElementById('cat-nombre').value = c.nombre;
          document.getElementById('btn-save-cat').textContent = 'Actualizar #' + c.id;
          document.getElementById('btn-cancel-cat').style.display = 'inline-block';
        });
        tr.querySelector('.btn-del').addEventListener('click', () => {
          window.CampusFindLayout.abrirModalConfirmacion({
            titulo: 'Eliminar categoría',
            mensaje: `¿Seguro que deseas eliminar la categoría "${c.nombre}"?`,
            onConfirmar: async () => {
              try {
                await window.CampusFindAPI.categorias.eliminar(c.id);
                window.CampusFindLayout.showToast('Categoría eliminada.', 'success');
                cargarLista();
              } catch (err) {
                window.CampusFindLayout.showToast(err.message, 'error');
              }
            },
          });
        });
        tbody.appendChild(tr);
      });
    };

    const resetForm = () => {
      editId = null;
      form.reset();
      document.getElementById('btn-save-cat').textContent = 'Crear Categoría';
      document.getElementById('btn-cancel-cat').style.display = 'none';
    };

    document.getElementById('btn-cancel-cat').addEventListener('click', resetForm);
    bindSearchDebounced(document.getElementById('search-cat'), filtros.categorias, 'texto', cargarLista);
    document.getElementById('btn-clear-search-cat').addEventListener('click', () => {
      filtros.categorias.texto = '';
      document.getElementById('search-cat').value = '';
      cargarLista();
    });
    document.getElementById('btn-csv-cat').addEventListener('click', () => {
      exportarCSV('categorias', ['ID', 'Nombre'], ultimosDatos.map((c) => [c.id, c.nombre]));
    });

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const nombre = document.getElementById('cat-nombre').value.trim();
      try {
        if (editId) {
          await window.CampusFindAPI.categorias.actualizar(editId, nombre);
          window.CampusFindLayout.showToast('Categoría actualizada.', 'success');
        } else {
          await window.CampusFindAPI.categorias.crear(nombre);
          window.CampusFindLayout.showToast('Categoría creada.', 'success');
        }
        resetForm();
        cargarLista();
      } catch (err) {
        window.CampusFindLayout.showToast(err.message, 'error');
      }
    });

    await cargarLista();
  }

  // =========================================================================
  // 3. BÁSICO: USUARIOS (CRUD COMPLETO CON EDICIÓN + BÚSQUEDA + FILTRO ROL)
  // =========================================================================
  async function renderUsuarios(panel) {
    const resTipos = await window.CampusFindAPI.catalogos.listar('tipos-usuario');
    const tipos = resTipos.registros || [];

    panel.innerHTML = `
      <div class="space-y-5">
        <div class="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 class="font-extrabold text-base sm:text-lg text-slate-900">Usuarios Institucionales (<span id="usr-count">0</span>)</h2>
            <p class="text-xs text-slate-500">Formulario Básico 3/6 • Tabla <code class="font-mono">usuarios</code> (FK <code class="font-mono">tipo_usuario_id</code>) con edición y búsqueda</p>
          </div>
          <div class="flex flex-wrap items-center gap-2">
            <input id="search-usr" type="search" value="${esc(filtros.usuarios.texto)}" placeholder="🔍 Buscar nombre, correo o tel..." class="text-xs px-3 py-2 rounded-xl border border-slate-300 outline-none focus:border-indigo-700 w-56" />
            <select id="filter-usr-rol" class="text-xs p-2 rounded-xl border border-slate-300 bg-white outline-none">
              <option value="todos">Todos los roles</option>
              ${tipos.map((t) => `<option value="${t.id}" ${filtros.usuarios.rol === String(t.id) ? 'selected' : ''}>${esc(t.nombre)}</option>`).join('')}
            </select>
            <button id="btn-clear-search-usr" type="button" class="px-3 py-2 rounded-xl border border-slate-200 hover:bg-slate-100 text-xs font-semibold text-slate-600 cursor-pointer">Limpiar</button>
            <button id="btn-csv-usr" type="button" class="px-3 py-2 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 text-xs font-bold cursor-pointer">⬇ CSV</button>
          </div>
        </div>

        <form id="form-crud-user" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-2.5 p-4 rounded-2xl bg-slate-50 border border-slate-200">
          <div>
            <input id="usr-nombre" type="text" required minlength="3" maxlength="100" pattern="[a-zA-ZáéíóúÁÉÍÓÚñÑüÜ\\s.()'\\-]{3,100}" data-error="err-usr-nom" placeholder="Nombre completo *" class="w-full text-xs px-3 py-2 rounded-xl border border-slate-300 bg-white outline-none" />
            <div id="err-usr-nom" class="field-error-msg">Solo letras y espacios (3-100)</div>
          </div>
          <div>
            <input id="usr-correo" type="email" required spellcheck="false" data-error="err-usr-mail" placeholder="correo@campusfind.edu *" class="w-full text-xs px-3 py-2 rounded-xl border border-slate-300 bg-white outline-none" />
            <div id="err-usr-mail" class="field-error-msg">Correo electrónico inválido</div>
          </div>
          <div>
            <input id="usr-tel" type="tel" pattern="[0-9+\\-\\s()]{7,20}" data-error="err-usr-tel" placeholder="Teléfono (ej. 7788-9900)" class="w-full text-xs px-3 py-2 rounded-xl border border-slate-300 bg-white outline-none" />
            <div id="err-usr-tel" class="field-error-msg">7 a 20 dígitos válidos</div>
          </div>
          <div>
            <input id="usr-pass" type="password" minlength="6" placeholder="Contraseña (opcional)" class="w-full text-xs px-3 py-2 rounded-xl border border-slate-300 bg-white outline-none" />
          </div>
          <div>
            <select id="usr-rol" required class="w-full text-xs p-2 rounded-xl border border-slate-300 bg-white outline-none">
              ${tipos.map((t) => `<option value="${t.id}">${esc(t.nombre)}</option>`).join('')}
            </select>
          </div>
          <div class="flex gap-1.5 items-start">
            <button id="btn-save-usr" type="submit" class="flex-1 px-3 py-2 rounded-xl bg-indigo-700 hover:bg-indigo-800 text-white text-xs font-bold cursor-pointer">Registrar</button>
            <button id="btn-cancel-usr" type="button" style="display:none" class="px-2.5 py-2 rounded-xl bg-slate-200 hover:bg-slate-300 text-slate-700 text-xs font-bold cursor-pointer">✕</button>
          </div>
        </form>

        <div class="overflow-x-auto">
          <table class="w-full text-left border-collapse text-xs sm:text-sm">
            <thead>
              <tr class="bg-slate-50 border-b border-slate-200 text-[11px] uppercase text-slate-500">
                <th class="py-2.5 px-3">ID</th>
                <th class="py-2.5 px-3">Nombre</th>
                <th class="py-2.5 px-3">Correo</th>
                <th class="py-2.5 px-3">Teléfono</th>
                <th class="py-2.5 px-3">Rol</th>
                <th class="py-2.5 px-3 text-right">Acciones</th>
              </tr>
            </thead>
            <tbody id="tbody-usr" class="divide-y divide-slate-100"></tbody>
          </table>
        </div>
      </div>
    `;

    const form = document.getElementById('form-crud-user');
    window.CampusFindLayout.initFormValidation(form);
    let ultimosDatos = [];

    const cargarLista = async () => {
      const res = await window.CampusFindAPI.usuarios.listar({
        texto: filtros.usuarios.texto || undefined,
        tipo_usuario_id: filtros.usuarios.rol !== 'todos' ? filtros.usuarios.rol : undefined,
      });
      ultimosDatos = res.usuarios || [];
      document.getElementById('usr-count').textContent = String(ultimosDatos.length);
      const tbody = document.getElementById('tbody-usr');
      tbody.innerHTML = '';
      if (ultimosDatos.length === 0) {
        tbody.innerHTML = `<tr><td colspan="6" class="py-8 text-center text-slate-400">No se encontraron usuarios.</td></tr>`;
        return;
      }
      ultimosDatos.forEach((u) => {
        const tr = document.createElement('tr');
        tr.className = 'hover:bg-slate-50/70';
        const rolNombre = u.tipo_usuario?.nombre || 'estudiante';
        tr.innerHTML = `
          <td class="py-2.5 px-3 font-mono text-xs text-slate-400">#${u.id}</td>
          <td class="py-2.5 px-3 font-bold text-slate-900">${esc(u.nombre)}</td>
          <td class="py-2.5 px-3 text-xs text-slate-600 font-mono">${esc(u.correo)}</td>
          <td class="py-2.5 px-3 text-xs text-slate-600">${esc(u.telefono || '—')}</td>
          <td class="py-2.5 px-3"><span class="px-2 py-0.5 rounded-full text-[11px] font-bold capitalize bg-slate-100 text-slate-700">${esc(rolNombre)}</span></td>
          <td class="py-2.5 px-3 text-right space-x-1.5">
            <button type="button" class="btn-edit px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-indigo-50 text-indigo-700 text-xs font-bold cursor-pointer">Editar</button>
            <button type="button" class="btn-del px-2.5 py-1 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-bold cursor-pointer">Eliminar</button>
          </td>
        `;
        tr.querySelector('.btn-edit').addEventListener('click', () => {
          editId = u.id;
          document.getElementById('usr-nombre').value = u.nombre || '';
          document.getElementById('usr-correo').value = u.correo || '';
          document.getElementById('usr-tel').value = u.telefono || '';
          document.getElementById('usr-pass').value = '';
          document.getElementById('usr-rol').value = String(u.tipo_usuario_id || 1);
          document.getElementById('btn-save-usr').textContent = 'Actualizar #' + u.id;
          document.getElementById('btn-cancel-usr').style.display = 'inline-block';
        });
        tr.querySelector('.btn-del').addEventListener('click', () => {
          window.CampusFindLayout.abrirModalConfirmacion({
            titulo: 'Eliminar usuario',
            mensaje: `¿Deseas eliminar la cuenta de "${u.nombre}"?`,
            onConfirmar: async () => {
              try {
                await window.CampusFindAPI.usuarios.eliminar(u.id);
                window.CampusFindLayout.showToast('Usuario eliminado.', 'success');
                cargarLista();
              } catch (err) {
                window.CampusFindLayout.showToast(err.message, 'error');
              }
            },
          });
        });
        tbody.appendChild(tr);
      });
    };

    const resetForm = () => {
      editId = null;
      form.reset();
      document.getElementById('btn-save-usr').textContent = 'Registrar';
      document.getElementById('btn-cancel-usr').style.display = 'none';
    };

    document.getElementById('btn-cancel-usr').addEventListener('click', resetForm);
    bindSearchDebounced(document.getElementById('search-usr'), filtros.usuarios, 'texto', cargarLista);
    document.getElementById('filter-usr-rol').addEventListener('change', (e) => {
      filtros.usuarios.rol = e.target.value;
      cargarLista();
    });
    document.getElementById('btn-clear-search-usr').addEventListener('click', () => {
      filtros.usuarios.texto = '';
      filtros.usuarios.rol = 'todos';
      document.getElementById('search-usr').value = '';
      document.getElementById('filter-usr-rol').value = 'todos';
      cargarLista();
    });
    document.getElementById('btn-csv-usr').addEventListener('click', () => {
      exportarCSV(
        'usuarios',
        ['ID', 'Nombre', 'Correo', 'Telefono', 'Rol'],
        ultimosDatos.map((u) => [u.id, u.nombre, u.correo, u.telefono || '', u.tipo_usuario?.nombre || ''])
      );
    });

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const payload = {
        nombre: document.getElementById('usr-nombre').value.trim(),
        correo: document.getElementById('usr-correo').value.trim(),
        telefono: document.getElementById('usr-tel').value.trim(),
        tipo_usuario_id: Number(document.getElementById('usr-rol').value),
      };
      const pass = document.getElementById('usr-pass').value.trim();
      if (pass) payload.contraseña = pass;

      try {
        if (editId) {
          await window.CampusFindAPI.usuarios.actualizar(editId, payload);
          window.CampusFindLayout.showToast('Usuario actualizado correctamente.', 'success');
        } else {
          await window.CampusFindAPI.usuarios.crear(payload);
          window.CampusFindLayout.showToast('Usuario registrado (contraseña por defecto: password123).', 'success');
        }
        resetForm();
        cargarLista();
      } catch (err) {
        window.CampusFindLayout.showToast(err.message, 'error');
      }
    });

    await cargarLista();
  }

  // =========================================================================
  // 4, 5, 6. BÁSICOS: CATÁLOGOS MAESTROS (tipos_usuario, estados, estados_reclamacion)
  // =========================================================================
  async function renderCatalogoGenerico(panel, tipo) {
    const meta = {
      'tipos-usuario': {
        titulo: 'Tipos de Usuario (Roles RBAC)',
        sub: 'Formulario Básico 4/6 • Tabla tipos_usuario',
        placeholder: 'Ej. invitado, coordinador...',
      },
      estados: {
        titulo: 'Estados de Objeto (Ciclo de Vida)',
        sub: 'Formulario Básico 5/6 • Tabla estados',
        placeholder: 'Ej. perdido, encontrado, donado...',
      },
      'estados-reclamacion': {
        titulo: 'Estados de Reclamación (Dictamen)',
        sub: 'Formulario Básico 6/6 • Tabla estados_reclamacion',
        placeholder: 'Ej. pendiente, en_verificacion...',
      },
    }[tipo];

    panel.innerHTML = `
      <div class="space-y-5">
        <div class="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 class="font-extrabold text-base sm:text-lg text-slate-900">${meta.titulo} (<span id="gen-count">0</span>)</h2>
            <p class="text-xs text-slate-500">${meta.sub} con búsqueda interactiva e integridad referencial 3FN</p>
          </div>
          <div class="flex flex-wrap items-center gap-2">
            <input id="search-gen" type="search" value="${esc(filtros[tipo].texto)}" placeholder="🔍 Buscar por nombre..." class="text-xs px-3 py-2 rounded-xl border border-slate-300 outline-none focus:border-indigo-700 w-56" />
            <button id="btn-clear-search-gen" type="button" class="px-3 py-2 rounded-xl border border-slate-200 hover:bg-slate-100 text-xs font-semibold text-slate-600 cursor-pointer">Limpiar</button>
          </div>
        </div>

        <form id="form-crud-gen" class="flex flex-wrap items-start gap-2.5 p-4 rounded-2xl bg-slate-50 border border-slate-200 max-w-xl">
          <div class="flex-1 min-w-[220px]">
            <input id="gen-nombre" type="text" required minlength="3" maxlength="40" pattern="[a-zA-ZáéíóúÁÉÍÓÚñÑüÜ0-9\\s_\\-]{3,40}" data-error="err-gen-nom" placeholder="${meta.placeholder} *" class="w-full text-xs sm:text-sm px-3.5 py-2 rounded-xl border border-slate-300 bg-white outline-none focus:border-indigo-700" />
            <div id="err-gen-nom" class="field-error-msg">Entre 3 y 40 caracteres alfanuméricos válidos.</div>
          </div>
          <button id="btn-save-gen" type="submit" class="px-4 py-2 rounded-xl bg-indigo-700 hover:bg-indigo-800 text-white text-xs sm:text-sm font-bold cursor-pointer">Guardar</button>
          <button id="btn-cancel-gen" type="button" style="display:none" class="px-3 py-2 rounded-xl bg-slate-200 hover:bg-slate-300 text-slate-700 text-xs font-bold cursor-pointer">Cancelar</button>
        </form>

        <div class="overflow-x-auto">
          <table class="w-full text-left border-collapse text-xs sm:text-sm">
            <thead>
              <tr class="bg-slate-50 border-b border-slate-200 text-[11px] uppercase text-slate-500">
                <th class="py-2.5 px-3">ID</th>
                <th class="py-2.5 px-3">Nombre del Registro</th>
                <th class="py-2.5 px-3 text-right">Acciones</th>
              </tr>
            </thead>
            <tbody id="tbody-gen" class="divide-y divide-slate-100"></tbody>
          </table>
        </div>
      </div>
    `;

    const form = document.getElementById('form-crud-gen');
    window.CampusFindLayout.initFormValidation(form);

    const cargarLista = async () => {
      const res = await window.CampusFindAPI.catalogos.listar(tipo, filtros[tipo].texto || undefined);
      const lista = res.registros || [];
      document.getElementById('gen-count').textContent = String(lista.length);
      const tbody = document.getElementById('tbody-gen');
      tbody.innerHTML = '';
      if (lista.length === 0) {
        tbody.innerHTML = `<tr><td colspan="3" class="py-8 text-center text-slate-400">Sin registros coincidentes.</td></tr>`;
        return;
      }
      lista.forEach((r) => {
        const tr = document.createElement('tr');
        tr.className = 'hover:bg-slate-50/70';
        tr.innerHTML = `
          <td class="py-2.5 px-3 font-mono text-xs text-slate-400">#${r.id}</td>
          <td class="py-2.5 px-3 font-bold capitalize text-slate-900">${esc(r.nombre)}</td>
          <td class="py-2.5 px-3 text-right space-x-1.5">
            <button type="button" class="btn-edit px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-indigo-50 text-indigo-700 text-xs font-bold cursor-pointer">Editar</button>
            <button type="button" class="btn-del px-2.5 py-1 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-bold cursor-pointer">Eliminar</button>
          </td>
        `;
        tr.querySelector('.btn-edit').addEventListener('click', () => {
          editId = r.id;
          document.getElementById('gen-nombre').value = r.nombre;
          document.getElementById('btn-save-gen').textContent = 'Actualizar #' + r.id;
          document.getElementById('btn-cancel-gen').style.display = 'inline-block';
        });
        tr.querySelector('.btn-del').addEventListener('click', () => {
          window.CampusFindLayout.abrirModalConfirmacion({
            titulo: 'Eliminar registro de catálogo',
            mensaje: `¿Deseas eliminar "${r.nombre}"? (SQLite bloqueará la acción si existen registros vinculados en 3FN).`,
            onConfirmar: async () => {
              try {
                await window.CampusFindAPI.catalogos.eliminar(tipo, r.id);
                window.CampusFindLayout.showToast('Registro eliminado.', 'success');
                cargarLista();
              } catch (err) {
                window.CampusFindLayout.showToast(err.message, 'error');
              }
            },
          });
        });
        tbody.appendChild(tr);
      });
    };

    const resetForm = () => {
      editId = null;
      form.reset();
      document.getElementById('btn-save-gen').textContent = 'Guardar';
      document.getElementById('btn-cancel-gen').style.display = 'none';
    };

    document.getElementById('btn-cancel-gen').addEventListener('click', resetForm);
    bindSearchDebounced(document.getElementById('search-gen'), filtros[tipo], 'texto', cargarLista);
    document.getElementById('btn-clear-search-gen').addEventListener('click', () => {
      filtros[tipo].texto = '';
      document.getElementById('search-gen').value = '';
      cargarLista();
    });

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const nombre = document.getElementById('gen-nombre').value.trim();
      try {
        if (editId) {
          await window.CampusFindAPI.catalogos.actualizar(tipo, editId, nombre);
          window.CampusFindLayout.showToast('Registro actualizado.', 'success');
        } else {
          await window.CampusFindAPI.catalogos.crear(tipo, nombre);
          window.CampusFindLayout.showToast('Registro creado.', 'success');
        }
        resetForm();
        cargarLista();
      } catch (err) {
        window.CampusFindLayout.showToast(err.message, 'error');
      }
    });

    await cargarLista();
  }

  // =========================================================================
  // 7. INTERMEDIO 1/3: OBJETOS REPORTADOS (4 FKs — CRUD + BÚSQUEDA + FILTROS)
  // =========================================================================
  async function renderObjetos(panel) {
    const [resCat, resUbi, resEst] = await Promise.all([
      window.CampusFindAPI.categorias.listar(),
      window.CampusFindAPI.ubicaciones.listar(),
      window.CampusFindAPI.catalogos.listar('estados'),
    ]);
    const categorias = resCat.categorias || [];
    const ubicaciones = resUbi.ubicaciones || [];
    const estados = resEst.registros || [];
    const hoy = new Date().toISOString().split('T')[0];

    panel.innerHTML = `
      <div class="space-y-5">
        <div class="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 class="font-extrabold text-base sm:text-lg text-slate-900">Objetos Reportados (<span id="obj-count">0</span>)</h2>
            <p class="text-xs text-slate-500">Formulario Intermedio 1/3 • Tabla <code class="font-mono">objetos</code> con 4 claves foráneas (usuario, categoría, ubicación, estado)</p>
          </div>
          <div class="flex flex-wrap items-center gap-2">
            <input id="search-obj" type="search" value="${esc(filtros.objetos.texto)}" placeholder="🔍 Buscar título o descripción..." class="text-xs px-3 py-2 rounded-xl border border-slate-300 outline-none focus:border-emerald-700 w-52" />
            <select id="filter-obj-cat" class="text-xs p-2 rounded-xl border border-slate-300 bg-white">
              <option value="todas">Todas las categorías</option>
              ${categorias.map((c) => `<option value="${c.id}" ${filtros.objetos.categoria === String(c.id) ? 'selected' : ''}>${esc(c.nombre)}</option>`).join('')}
            </select>
            <select id="filter-obj-est" class="text-xs p-2 rounded-xl border border-slate-300 bg-white">
              <option value="todos">Todos los estados</option>
              ${estados.map((s) => `<option value="${s.id}" ${filtros.objetos.estado === String(s.id) ? 'selected' : ''}>${esc(s.nombre)}</option>`).join('')}
            </select>
            <button id="btn-clear-search-obj" type="button" class="px-3 py-2 rounded-xl border border-slate-200 hover:bg-slate-100 text-xs font-semibold text-slate-600 cursor-pointer">Limpiar</button>
            <button id="btn-csv-obj" type="button" class="px-3 py-2 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 text-xs font-bold cursor-pointer">⬇ CSV</button>
          </div>
        </div>

        <form id="form-crud-obj" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 p-4 rounded-2xl bg-emerald-50/40 border border-emerald-200/80">
          <div class="sm:col-span-2">
            <input id="obj-titulo" type="text" required minlength="4" maxlength="150" data-error="err-obj-tit" placeholder="Título del objeto (4-150 caract.) *" class="w-full text-xs px-3 py-2 rounded-xl border border-slate-300 bg-white outline-none" />
            <div id="err-obj-tit" class="field-error-msg">Mínimo 4 caracteres</div>
          </div>
          <div>
            <select id="obj-cat" required class="w-full text-xs p-2 rounded-xl border border-slate-300 bg-white">
              ${categorias.map((c) => `<option value="${c.id}">${esc(c.nombre)}</option>`).join('')}
            </select>
          </div>
          <div>
            <select id="obj-est" required class="w-full text-xs p-2 rounded-xl border border-slate-300 bg-white">
              ${estados.map((s) => `<option value="${s.id}">${esc(s.nombre)}</option>`).join('')}
            </select>
          </div>
          <div class="sm:col-span-2">
            <select id="obj-ubi" required class="w-full text-xs p-2 rounded-xl border border-slate-300 bg-white">
              ${ubicaciones.map((u) => `<option value="${u.id}">${esc(u.edificio)} — ${esc(u.nombre)}</option>`).join('')}
            </select>
          </div>
          <div>
            <input id="obj-fecha" type="date" required max="${hoy}" value="${hoy}" class="w-full text-xs px-3 py-2 rounded-xl border border-slate-300 bg-white outline-none" />
          </div>
          <div class="flex gap-1.5 items-start">
            <button id="btn-save-obj" type="submit" class="flex-1 px-3 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold cursor-pointer">Crear Objeto</button>
            <button id="btn-cancel-obj" type="button" style="display:none" class="px-2.5 py-2 rounded-xl bg-slate-200 hover:bg-slate-300 text-slate-700 text-xs font-bold cursor-pointer">✕</button>
          </div>
          <div class="sm:col-span-2 lg:col-span-4">
            <textarea id="obj-desc" rows="2" required minlength="10" data-error="err-obj-desc" placeholder="Descripción detallada (mínimo 10 caracteres) *" class="w-full text-xs p-2.5 rounded-xl border border-slate-300 bg-white outline-none"></textarea>
            <div id="err-obj-desc" class="field-error-msg">La descripción debe tener al menos 10 caracteres.</div>
          </div>
        </form>

        <div class="overflow-x-auto">
          <table class="w-full text-left border-collapse text-xs sm:text-sm">
            <thead>
              <tr class="bg-slate-50 border-b border-slate-200 text-[11px] uppercase text-slate-500">
                <th class="py-2.5 px-3">ID</th>
                <th class="py-2.5 px-3">Objeto</th>
                <th class="py-2.5 px-3">Categoría / Ubicación</th>
                <th class="py-2.5 px-3">Estado</th>
                <th class="py-2.5 px-3">Fecha</th>
                <th class="py-2.5 px-3 text-right">Acciones</th>
              </tr>
            </thead>
            <tbody id="tbody-obj" class="divide-y divide-slate-100"></tbody>
          </table>
        </div>
      </div>
    `;

    const form = document.getElementById('form-crud-obj');
    window.CampusFindLayout.initFormValidation(form);
    let ultimosDatos = [];

    const cargarLista = async () => {
      const res = await window.CampusFindAPI.objetos.buscar({
        texto: filtros.objetos.texto || undefined,
        categoria: filtros.objetos.categoria,
        estado: filtros.objetos.estado,
      });
      ultimosDatos = res.objetos || [];
      document.getElementById('obj-count').textContent = String(ultimosDatos.length);
      const tbody = document.getElementById('tbody-obj');
      tbody.innerHTML = '';
      if (ultimosDatos.length === 0) {
        tbody.innerHTML = `<tr><td colspan="6" class="py-8 text-center text-slate-400">No se hallaron objetos con esos filtros.</td></tr>`;
        return;
      }
      ultimosDatos.forEach((o) => {
        const estNom = o.estado?.nombre || 'perdido';
        const tr = document.createElement('tr');
        tr.className = 'hover:bg-slate-50/70';
        tr.innerHTML = `
          <td class="py-2.5 px-3 font-mono text-xs text-slate-400">#${o.id}</td>
          <td class="py-2.5 px-3">
            <p class="font-bold text-slate-900">${esc(o.titulo)}</p>
            <p class="text-[11px] text-slate-500 line-clamp-1">${esc(o.descripcion)}</p>
          </td>
          <td class="py-2.5 px-3 text-xs">
            <span class="font-semibold text-slate-700">${esc(o.categoria?.nombre || '')}</span>
            <p class="text-[11px] text-slate-400">${esc(o.ubicacion?.nombre || '')}</p>
          </td>
          <td class="py-2.5 px-3"><span class="px-2 py-0.5 rounded-full text-[11px] font-bold capitalize ${estNom === 'perdido' ? 'bg-rose-50 text-rose-700' : estNom === 'encontrado' ? 'bg-emerald-50 text-emerald-700' : 'bg-blue-50 text-blue-700'}">${esc(estNom)}</span></td>
          <td class="py-2.5 px-3 text-xs text-slate-600">${esc(formatFecha(o.fecha_reporte))}</td>
          <td class="py-2.5 px-3 text-right space-x-1">
            <button type="button" class="btn-ver px-2 py-1 rounded-lg bg-blue-50 text-blue-700 text-xs font-bold cursor-pointer">Ver</button>
            <button type="button" class="btn-edit px-2 py-1 rounded-lg bg-slate-100 text-indigo-700 text-xs font-bold cursor-pointer">Editar</button>
            <button type="button" class="btn-del px-2 py-1 rounded-lg bg-rose-50 text-rose-700 text-xs font-bold cursor-pointer">Eliminar</button>
          </td>
        `;
        tr.querySelector('.btn-ver').addEventListener('click', () => window.CampusFindLayout.abrirModalDetalle(o));
        tr.querySelector('.btn-edit').addEventListener('click', () => {
          editId = o.id;
          document.getElementById('obj-titulo').value = o.titulo || '';
          document.getElementById('obj-cat').value = String(o.categoria_id);
          document.getElementById('obj-est').value = String(o.estado_id);
          document.getElementById('obj-ubi').value = String(o.ubicacion_id);
          document.getElementById('obj-fecha').value = formatInputDate(o.fecha_reporte);
          document.getElementById('obj-desc').value = o.descripcion || '';
          document.getElementById('btn-save-obj').textContent = 'Actualizar #' + o.id;
          document.getElementById('btn-cancel-obj').style.display = 'inline-block';
        });
        tr.querySelector('.btn-del').addEventListener('click', () => {
          window.CampusFindLayout.abrirModalConfirmacion({
            titulo: 'Eliminar objeto',
            mensaje: `¿Seguro que deseas eliminar "${o.titulo}" y sus reclamaciones asociadas?`,
            onConfirmar: async () => {
              try {
                await window.CampusFindAPI.objetos.eliminar(o.id);
                window.CampusFindLayout.showToast('Objeto eliminado.', 'success');
                cargarLista();
              } catch (err) {
                window.CampusFindLayout.showToast(err.message, 'error');
              }
            },
          });
        });
        tbody.appendChild(tr);
      });
    };

    const resetForm = () => {
      editId = null;
      form.reset();
      document.getElementById('obj-fecha').value = hoy;
      document.getElementById('btn-save-obj').textContent = 'Crear Objeto';
      document.getElementById('btn-cancel-obj').style.display = 'none';
    };

    document.getElementById('btn-cancel-obj').addEventListener('click', resetForm);
    bindSearchDebounced(document.getElementById('search-obj'), filtros.objetos, 'texto', cargarLista);
    document.getElementById('filter-obj-cat').addEventListener('change', (e) => {
      filtros.objetos.categoria = e.target.value;
      cargarLista();
    });
    document.getElementById('filter-obj-est').addEventListener('change', (e) => {
      filtros.objetos.estado = e.target.value;
      cargarLista();
    });
    document.getElementById('btn-clear-search-obj').addEventListener('click', () => {
      filtros.objetos = { texto: '', categoria: 'todas', estado: 'todos' };
      document.getElementById('search-obj').value = '';
      document.getElementById('filter-obj-cat').value = 'todas';
      document.getElementById('filter-obj-est').value = 'todos';
      cargarLista();
    });
    document.getElementById('btn-csv-obj').addEventListener('click', () => {
      exportarCSV(
        'objetos-campus-find',
        ['ID', 'Titulo', 'Categoria', 'Ubicacion', 'Estado', 'Fecha', 'Latitud', 'Longitud'],
        ultimosDatos.map((o) => [o.id, o.titulo, o.categoria?.nombre, o.ubicacion?.nombre, o.estado?.nombre, formatFecha(o.fecha_reporte), o.latitud, o.longitud])
      );
    });

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const ubiId = Number(document.getElementById('obj-ubi').value);
      const ubi = ubicaciones.find((u) => u.id === ubiId);
      const data = {
        titulo: document.getElementById('obj-titulo').value.trim(),
        categoria_id: Number(document.getElementById('obj-cat').value),
        estado_id: Number(document.getElementById('obj-est').value),
        ubicacion_id: ubiId,
        fecha_reporte: document.getElementById('obj-fecha').value,
        descripcion: document.getElementById('obj-desc').value.trim(),
        latitud: ubi?.latitud ?? 13.34212,
        longitud: ubi?.longitud ?? -88.41797,
      };
      try {
        if (editId) {
          await window.CampusFindAPI.objetos.actualizar(editId, data);
          window.CampusFindLayout.showToast('Objeto actualizado.', 'success');
        } else {
          await window.CampusFindAPI.objetos.crear(data);
          window.CampusFindLayout.showToast('Objeto creado.', 'success');
        }
        resetForm();
        cargarLista();
      } catch (err) {
        window.CampusFindLayout.showToast(err.message, 'error');
      }
    });

    await cargarLista();
  }

  // =========================================================================
  // 8. INTERMEDIO 2/3: RECLAMACIONES (3 FKs — CRUD + BÚSQUEDA + VALIDACIÓN)
  // =========================================================================
  async function renderReclamaciones(panel) {
    const [resObj, resEstRec] = await Promise.all([
      window.CampusFindAPI.objetos.listar(100),
      window.CampusFindAPI.catalogos.listar('estados-reclamacion'),
    ]);
    const objetos = resObj.objetos || [];
    const estadosRec = resEstRec.registros || [];

    panel.innerHTML = `
      <div class="space-y-5">
        <div class="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 class="font-extrabold text-base sm:text-lg text-slate-900">Solicitudes de Reclamación (<span id="rec-count">0</span>)</h2>
            <p class="text-xs text-slate-500">Formulario Intermedio 2/3 • Tabla <code class="font-mono">reclamaciones</code> (FKs: objeto, usuario, estado_reclamacion)</p>
          </div>
          <div class="flex flex-wrap items-center gap-2">
            <input id="search-rec" type="search" value="${esc(filtros.reclamaciones.texto)}" placeholder="🔍 Buscar objeto, solicitante o evidencia..." class="text-xs px-3 py-2 rounded-xl border border-slate-300 outline-none focus:border-emerald-700 w-60" />
            <select id="filter-rec-est" class="text-xs p-2 rounded-xl border border-slate-300 bg-white">
              <option value="todos">Todos los dictámenes</option>
              ${estadosRec.map((s) => `<option value="${s.id}" ${filtros.reclamaciones.estado === String(s.id) ? 'selected' : ''}>${esc(s.nombre)}</option>`).join('')}
            </select>
            <button id="btn-clear-search-rec" type="button" class="px-3 py-2 rounded-xl border border-slate-200 hover:bg-slate-100 text-xs font-semibold text-slate-600 cursor-pointer">Limpiar</button>
            <button id="btn-csv-rec" type="button" class="px-3 py-2 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 text-xs font-bold cursor-pointer">⬇ CSV</button>
          </div>
        </div>

        <form id="form-crud-rec" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 p-4 rounded-2xl bg-emerald-50/40 border border-emerald-200/80">
          <div class="sm:col-span-2">
            <select id="rec-objeto" required class="w-full text-xs p-2 rounded-xl border border-slate-300 bg-white">
              ${objetos.map((o) => `<option value="${o.id}">#${o.id} — ${esc(o.titulo)}</option>`).join('')}
            </select>
          </div>
          <div>
            <select id="rec-estado" required class="w-full text-xs p-2 rounded-xl border border-slate-300 bg-white">
              ${estadosRec.map((s) => `<option value="${s.id}">${esc(s.nombre)}</option>`).join('')}
            </select>
          </div>
          <div class="flex gap-1.5 items-start">
            <button id="btn-save-rec" type="submit" class="flex-1 px-3 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold cursor-pointer">Crear Reclamo</button>
            <button id="btn-cancel-rec" type="button" style="display:none" class="px-2.5 py-2 rounded-xl bg-slate-200 hover:bg-slate-300 text-slate-700 text-xs font-bold cursor-pointer">✕</button>
          </div>
          <div class="sm:col-span-2 lg:col-span-4">
            <textarea id="rec-desc" rows="2" required minlength="10" data-error="err-rec-desc" placeholder="Evidencia o justificación de propiedad (mínimo 10 caracteres) *" class="w-full text-xs p-2.5 rounded-xl border border-slate-300 bg-white outline-none"></textarea>
            <div id="err-rec-desc" class="field-error-msg">La evidencia debe contener al menos 10 caracteres.</div>
          </div>
        </form>

        <div class="overflow-x-auto">
          <table class="w-full text-left border-collapse text-xs sm:text-sm">
            <thead>
              <tr class="bg-slate-50 border-b border-slate-200 text-[11px] uppercase text-slate-500">
                <th class="py-2.5 px-3">ID</th>
                <th class="py-2.5 px-3">Objeto</th>
                <th class="py-2.5 px-3">Solicitante</th>
                <th class="py-2.5 px-3">Evidencia</th>
                <th class="py-2.5 px-3">Dictamen</th>
                <th class="py-2.5 px-3 text-right">Acciones</th>
              </tr>
            </thead>
            <tbody id="tbody-rec" class="divide-y divide-slate-100"></tbody>
          </table>
        </div>
      </div>
    `;

    const form = document.getElementById('form-crud-rec');
    window.CampusFindLayout.initFormValidation(form);
    let ultimosDatos = [];

    const cargarLista = async () => {
      const res = await window.CampusFindAPI.reclamaciones.listar({
        texto: filtros.reclamaciones.texto || undefined,
        estado_reclamacion_id: filtros.reclamaciones.estado !== 'todos' ? filtros.reclamaciones.estado : undefined,
      });
      ultimosDatos = res.reclamaciones || [];
      document.getElementById('rec-count').textContent = String(ultimosDatos.length);
      const tbody = document.getElementById('tbody-rec');
      tbody.innerHTML = '';
      if (ultimosDatos.length === 0) {
        tbody.innerHTML = `<tr><td colspan="6" class="py-8 text-center text-slate-400">No se hallaron reclamaciones.</td></tr>`;
        return;
      }
      ultimosDatos.forEach((r) => {
        const estNom = r.estado_reclamacion?.nombre || 'pendiente';
        const tr = document.createElement('tr');
        tr.className = 'hover:bg-slate-50/70';
        tr.innerHTML = `
          <td class="py-2.5 px-3 font-mono text-xs text-slate-400">#${r.id}</td>
          <td class="py-2.5 px-3 font-bold text-slate-900">${esc(r.objeto?.titulo || 'Objeto')}</td>
          <td class="py-2.5 px-3 text-xs">${esc(r.usuario?.nombre || '')}</td>
          <td class="py-2.5 px-3 text-xs text-slate-600 max-w-xs"><p class="line-clamp-2">${esc(r.descripcion)}</p></td>
          <td class="py-2.5 px-3"><span class="px-2 py-0.5 rounded-full text-[11px] font-bold capitalize ${r.estado_reclamacion_id === 2 ? 'bg-emerald-50 text-emerald-700' : r.estado_reclamacion_id === 3 ? 'bg-rose-50 text-rose-700' : 'bg-amber-50 text-amber-800'}">${esc(estNom)}</span></td>
          <td class="py-2.5 px-3 text-right space-x-1">
            <button type="button" class="btn-edit px-2 py-1 rounded-lg bg-slate-100 text-indigo-700 text-xs font-bold cursor-pointer">Editar</button>
            <button type="button" class="btn-del px-2 py-1 rounded-lg bg-rose-50 text-rose-700 text-xs font-bold cursor-pointer">Eliminar</button>
          </td>
        `;
        tr.querySelector('.btn-edit').addEventListener('click', () => {
          editId = r.id;
          document.getElementById('rec-objeto').value = String(r.objeto_id);
          document.getElementById('rec-objeto').disabled = true;
          document.getElementById('rec-estado').value = String(r.estado_reclamacion_id);
          document.getElementById('rec-desc').value = r.descripcion || '';
          document.getElementById('btn-save-rec').textContent = 'Actualizar #' + r.id;
          document.getElementById('btn-cancel-rec').style.display = 'inline-block';
        });
        tr.querySelector('.btn-del').addEventListener('click', () => {
          window.CampusFindLayout.abrirModalConfirmacion({
            titulo: 'Eliminar reclamación',
            mensaje: `¿Deseas eliminar la reclamación #${r.id}?`,
            onConfirmar: async () => {
              try {
                await window.CampusFindAPI.reclamaciones.eliminar(r.id);
                window.CampusFindLayout.showToast('Reclamación eliminada.', 'success');
                cargarLista();
              } catch (err) {
                window.CampusFindLayout.showToast(err.message, 'error');
              }
            },
          });
        });
        tbody.appendChild(tr);
      });
    };

    const resetForm = () => {
      editId = null;
      form.reset();
      document.getElementById('rec-objeto').disabled = false;
      document.getElementById('btn-save-rec').textContent = 'Crear Reclamo';
      document.getElementById('btn-cancel-rec').style.display = 'none';
    };

    document.getElementById('btn-cancel-rec').addEventListener('click', resetForm);
    bindSearchDebounced(document.getElementById('search-rec'), filtros.reclamaciones, 'texto', cargarLista);
    document.getElementById('filter-rec-est').addEventListener('change', (e) => {
      filtros.reclamaciones.estado = e.target.value;
      cargarLista();
    });
    document.getElementById('btn-clear-search-rec').addEventListener('click', () => {
      filtros.reclamaciones = { texto: '', estado: 'todos' };
      document.getElementById('search-rec').value = '';
      document.getElementById('filter-rec-est').value = 'todos';
      cargarLista();
    });
    document.getElementById('btn-csv-rec').addEventListener('click', () => {
      exportarCSV(
        'reclamaciones',
        ['ID', 'Objeto', 'Solicitante', 'Evidencia', 'Estado', 'Fecha'],
        ultimosDatos.map((r) => [r.id, r.objeto?.titulo, r.usuario?.nombre, r.descripcion, r.estado_reclamacion?.nombre, formatFecha(r.fecha)])
      );
    });

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      try {
        if (editId) {
          await window.CampusFindAPI.reclamaciones.actualizar(editId, {
            descripcion: document.getElementById('rec-desc').value.trim(),
            estado_reclamacion_id: Number(document.getElementById('rec-estado').value),
          });
          window.CampusFindLayout.showToast('Reclamación actualizada.', 'success');
        } else {
          const created = await window.CampusFindAPI.reclamaciones.crear({
            objeto_id: Number(document.getElementById('rec-objeto').value),
            descripcion: document.getElementById('rec-desc').value.trim(),
          });
          const estSel = Number(document.getElementById('rec-estado').value);
          if (estSel !== 1 && created?.reclamacion?.id) {
            await window.CampusFindAPI.reclamaciones.actualizarEstado(created.reclamacion.id, estSel);
          }
          window.CampusFindLayout.showToast('Reclamación registrada.', 'success');
        }
        resetForm();
        cargarLista();
      } catch (err) {
        window.CampusFindLayout.showToast(err.message, 'error');
      }
    });

    await cargarLista();
  }

  // =========================================================================
  // 9. INTERMEDIO 3/3: ENTREGAS / ACTAS OFICIALES (1:1 — CRUD + BÚSQUEDA + IMPRIMIR)
  // =========================================================================
  async function renderEntregas(panel) {
    const resRec = await window.CampusFindAPI.reclamaciones.listar();
    const reclamacionesSinEntrega = (resRec.reclamaciones || []).filter((r) => !r.entrega && r.estado_reclamacion_id !== 3);
    const hoy = new Date().toISOString().split('T')[0];

    panel.innerHTML = `
      <div class="space-y-5">
        <div class="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 class="font-extrabold text-base sm:text-lg text-slate-900">Actas Oficiales de Entrega (<span id="ent-count">0</span>)</h2>
            <p class="text-xs text-slate-500">Formulario Intermedio 3/3 • Tabla <code class="font-mono">entregas</code> (Relación 1:1 con reclamaciones) + impresión de acta</p>
          </div>
          <div class="flex flex-wrap items-center gap-2">
            <input id="search-ent" type="search" value="${esc(filtros.entregas.texto)}" placeholder="🔍 Buscar acta, objeto, receptor..." class="text-xs px-3 py-2 rounded-xl border border-slate-300 outline-none focus:border-emerald-700 w-60" />
            <button id="btn-clear-search-ent" type="button" class="px-3 py-2 rounded-xl border border-slate-200 hover:bg-slate-100 text-xs font-semibold text-slate-600 cursor-pointer">Limpiar</button>
            <button id="btn-csv-ent" type="button" class="px-3 py-2 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 text-xs font-bold cursor-pointer">⬇ CSV</button>
          </div>
        </div>

        <form id="form-crud-ent" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 p-4 rounded-2xl bg-emerald-50/40 border border-emerald-200/80">
          <div class="sm:col-span-2">
            <select id="ent-rec" required class="w-full text-xs p-2 rounded-xl border border-slate-300 bg-white">
              ${
                reclamacionesSinEntrega.length > 0
                  ? reclamacionesSinEntrega
                      .map((r) => `<option value="${r.id}">Reclamo #${r.id} — ${esc(r.objeto?.titulo || 'Objeto')} (${esc(r.usuario?.nombre || '')})</option>`)
                      .join('')
                  : `<option value="">No hay reclamaciones pendientes de entrega</option>`
              }
            </select>
          </div>
          <div>
            <input id="ent-fecha" type="date" required value="${hoy}" class="w-full text-xs px-3 py-2 rounded-xl border border-slate-300 bg-white outline-none" />
          </div>
          <div class="flex gap-1.5 items-start">
            <button id="btn-save-ent" type="submit" class="flex-1 px-3 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold cursor-pointer">Emitir Acta</button>
            <button id="btn-cancel-ent" type="button" style="display:none" class="px-2.5 py-2 rounded-xl bg-slate-200 hover:bg-slate-300 text-slate-700 text-xs font-bold cursor-pointer">✕</button>
          </div>
          <div class="sm:col-span-2 lg:col-span-4">
            <textarea id="ent-obs" rows="2" required minlength="10" maxlength="500" data-error="err-ent-obs" placeholder="Observaciones oficiales de verificación y entrega (10-500 caracteres) *" class="w-full text-xs p-2.5 rounded-xl border border-slate-300 bg-white outline-none"></textarea>
            <div id="err-ent-obs" class="field-error-msg">Las observaciones deben tener entre 10 y 500 caracteres.</div>
          </div>
        </form>

        <div class="overflow-x-auto">
          <table class="w-full text-left border-collapse text-xs sm:text-sm">
            <thead>
              <tr class="bg-slate-50 border-b border-slate-200 text-[11px] uppercase text-slate-500">
                <th class="py-2.5 px-3">Acta #</th>
                <th class="py-2.5 px-3">Objeto Recuperado</th>
                <th class="py-2.5 px-3">Entregado a</th>
                <th class="py-2.5 px-3">Fecha</th>
                <th class="py-2.5 px-3">Observaciones</th>
                <th class="py-2.5 px-3 text-right">Acciones</th>
              </tr>
            </thead>
            <tbody id="tbody-ent" class="divide-y divide-slate-100"></tbody>
          </table>
        </div>
      </div>
    `;

    const form = document.getElementById('form-crud-ent');
    window.CampusFindLayout.initFormValidation(form);
    let ultimosDatos = [];

    const cargarLista = async () => {
      const res = await window.CampusFindAPI.entregas.listar(filtros.entregas.texto || undefined);
      ultimosDatos = res.entregas || [];
      document.getElementById('ent-count').textContent = String(ultimosDatos.length);
      const tbody = document.getElementById('tbody-ent');
      tbody.innerHTML = '';
      if (ultimosDatos.length === 0) {
        tbody.innerHTML = `<tr><td colspan="6" class="py-8 text-center text-slate-400">No se hallaron actas de entrega.</td></tr>`;
        return;
      }
      ultimosDatos.forEach((ent) => {
        const tr = document.createElement('tr');
        tr.className = 'hover:bg-slate-50/70';
        tr.innerHTML = `
          <td class="py-2.5 px-3 font-mono font-bold text-blue-700">#${ent.id}</td>
          <td class="py-2.5 px-3 font-bold text-slate-900">${esc(ent.reclamacion?.objeto?.titulo || 'Objeto')}</td>
          <td class="py-2.5 px-3 text-xs">${esc(ent.reclamacion?.usuario?.nombre || 'Propietario')}</td>
          <td class="py-2.5 px-3 text-xs text-slate-600">${esc(formatFecha(ent.fecha))}</td>
          <td class="py-2.5 px-3 text-xs text-slate-600 max-w-xs"><p class="line-clamp-2">${esc(ent.observaciones)}</p></td>
          <td class="py-2.5 px-3 text-right space-x-1">
            <button type="button" class="btn-print px-2 py-1 rounded-lg bg-blue-50 text-blue-700 text-xs font-bold cursor-pointer">🖨️ Acta</button>
            <button type="button" class="btn-edit px-2 py-1 rounded-lg bg-slate-100 text-indigo-700 text-xs font-bold cursor-pointer">Editar</button>
            <button type="button" class="btn-del px-2 py-1 rounded-lg bg-rose-50 text-rose-700 text-xs font-bold cursor-pointer">Eliminar</button>
          </td>
        `;
        tr.querySelector('.btn-print').addEventListener('click', () => imprimirActaEntrega(ent));
        tr.querySelector('.btn-edit').addEventListener('click', () => {
          editId = ent.id;
          document.getElementById('ent-rec').disabled = true;
          document.getElementById('ent-fecha').value = formatInputDate(ent.fecha);
          document.getElementById('ent-obs').value = ent.observaciones || '';
          document.getElementById('btn-save-ent').textContent = 'Actualizar #' + ent.id;
          document.getElementById('btn-cancel-ent').style.display = 'inline-block';
        });
        tr.querySelector('.btn-del').addEventListener('click', () => {
          window.CampusFindLayout.abrirModalConfirmacion({
            titulo: 'Eliminar acta de entrega',
            mensaje: `¿Seguro que deseas eliminar el Acta #${ent.id}?`,
            onConfirmar: async () => {
              try {
                await window.CampusFindAPI.entregas.eliminar(ent.id);
                window.CampusFindLayout.showToast('Acta eliminada.', 'success');
                cargarTab();
              } catch (err) {
                window.CampusFindLayout.showToast(err.message, 'error');
              }
            },
          });
        });
        tbody.appendChild(tr);
      });
    };

    const resetForm = () => {
      editId = null;
      form.reset();
      document.getElementById('ent-rec').disabled = false;
      document.getElementById('ent-fecha').value = hoy;
      document.getElementById('btn-save-ent').textContent = 'Emitir Acta';
      document.getElementById('btn-cancel-ent').style.display = 'none';
    };

    document.getElementById('btn-cancel-ent').addEventListener('click', resetForm);
    bindSearchDebounced(document.getElementById('search-ent'), filtros.entregas, 'texto', cargarLista);
    document.getElementById('btn-clear-search-ent').addEventListener('click', () => {
      filtros.entregas.texto = '';
      document.getElementById('search-ent').value = '';
      cargarLista();
    });
    document.getElementById('btn-csv-ent').addEventListener('click', () => {
      exportarCSV(
        'actas-entrega',
        ['ActaID', 'ReclamacionID', 'Objeto', 'Receptor', 'Fecha', 'Observaciones'],
        ultimosDatos.map((e) => [e.id, e.reclamacion_id, e.reclamacion?.objeto?.titulo, e.reclamacion?.usuario?.nombre, formatFecha(e.fecha), e.observaciones])
      );
    });

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      try {
        if (editId) {
          await window.CampusFindAPI.entregas.actualizar(editId, {
            fecha: document.getElementById('ent-fecha').value,
            observaciones: document.getElementById('ent-obs').value.trim(),
          });
          window.CampusFindLayout.showToast('Acta de entrega actualizada.', 'success');
          resetForm();
          cargarLista();
        } else {
          const recId = Number(document.getElementById('ent-rec').value);
          if (!recId) {
            window.CampusFindLayout.showToast('No hay reclamaciones disponibles para emitir nueva acta.', 'error');
            return;
          }
          await window.CampusFindAPI.entregas.registrar({
            reclamacion_id: recId,
            fecha: document.getElementById('ent-fecha').value,
            observaciones: document.getElementById('ent-obs').value.trim(),
          });
          window.CampusFindLayout.showToast('Acta de entrega oficial emitida.', 'success');
          cargarTab();
        }
      } catch (err) {
        window.CampusFindLayout.showToast(err.message, 'error');
      }
    });

    await cargarLista();
  }

  // =========================================================================
  // 10. ESQUEMA 3FN EN VIVO + EQUIVALENCIA TÉCNICA NODE/SEQUELIZE <-> C#/EF CORE
  // =========================================================================
  async function renderEsquema(panel) {
    const res = await window.CampusFindAPI.stats.esquema();
    const tablas = res.tablas || [];

    panel.innerHTML = `
      <div class="space-y-6">
        <div>
          <h2 class="font-extrabold text-base sm:text-lg text-slate-900">Arquitectura Relacional en 3FN (${tablas.length} Tablas en Vivo)</h2>
          <p class="text-xs text-slate-500">${esc(res.motor || 'SQLite3')} • ${esc(res.orm || 'Sequelize ORM + TypeScript POO')}</p>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          ${tablas
            .map(
              (t) => `
            <div class="p-4 rounded-2xl border border-slate-200 bg-slate-50/70 space-y-2">
              <div class="flex items-center justify-between gap-2">
                <code class="font-mono font-extrabold text-sm text-indigo-800">${esc(t.nombre)}</code>
                <span class="px-2 py-0.5 rounded-full text-[11px] font-bold bg-indigo-100 text-indigo-800">${t.registros} reg.</span>
              </div>
              <p class="text-[11px] font-semibold text-emerald-700">${esc(t.formaNormal)}</p>
              <p class="text-xs text-slate-600 leading-relaxed">${esc(t.descripcion)}</p>
              <div class="pt-2 border-t border-slate-200 text-[11px] space-y-1 font-mono text-slate-600">
                <p><strong class="text-slate-800">PK:</strong> ${esc(t.pk)}</p>
                ${
                  t.fks && t.fks.length > 0
                    ? `<p><strong class="text-slate-800">FKs:</strong> ${t.fks.map((fk) => esc(fk)).join(', ')}</p>`
                    : `<p class="text-slate-400">Sin claves foráneas (tabla catálogo)</p>`
                }
              </div>
            </div>
          `
            )
            .join('')}
        </div>

        <!-- Equivalencia técnica Node/Sequelize <-> C# ASP.NET Core / Entity Framework Core -->
        <div class="p-5 rounded-2xl bg-purple-50/60 border border-purple-200 space-y-3">
          <div>
            <h3 class="font-extrabold text-sm sm:text-base text-purple-950">🔄 Equivalencia Arquitectónica: Node.js + Sequelize ↔ C# ASP.NET Core + Entity Framework Core</h3>
            <p class="text-xs text-purple-800">Mapa directo de correspondencia para evaluar el diseño POO, ORM y capas del proyecto frente al stack .NET esperado:</p>
          </div>
          <div class="overflow-x-auto bg-white rounded-xl border border-purple-200">
            <table class="w-full text-left border-collapse text-xs">
              <thead>
                <tr class="bg-purple-100/70 text-purple-950 uppercase text-[10px]">
                  <th class="py-2.5 px-3">Capa / Concepto</th>
                  <th class="py-2.5 px-3">Implementación Actual (Node + Sequelize)</th>
                  <th class="py-2.5 px-3">Equivalente en C# + Entity Framework Core</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-slate-100">
                <tr><td class="py-2 px-3 font-bold">Contexto de BD</td><td class="py-2 px-3 font-mono">backend/database/database.ts (Sequelize)</td><td class="py-2 px-3 font-mono">CampusFindDbContext : DbContext</td></tr>
                <tr><td class="py-2 px-3 font-bold">Entidades 3FN (9)</td><td class="py-2 px-3 font-mono">backend/models/*.ts (extends EntidadBase)</td><td class="py-2 px-3 font-mono">Models/*.cs (DbSet&lt;Objeto&gt;, [Key], [ForeignKey])</td></tr>
                <tr><td class="py-2 px-3 font-bold">Relaciones y Cascadas</td><td class="py-2 px-3 font-mono">hasMany / belongsTo / hasOne + onDelete</td><td class="py-2 px-3 font-mono">OnModelCreating(ModelBuilder) + DeleteBehavior.Restrict/Cascade</td></tr>
                <tr><td class="py-2 px-3 font-bold">Controladores API</td><td class="py-2 px-3 font-mono">backend/controllers/*Controller.ts</td><td class="py-2 px-3 font-mono">[ApiController] [Route("api/[controller]")] ControllerBase</td></tr>
                <tr><td class="py-2 px-3 font-bold">Seguridad JWT + RBAC</td><td class="py-2 px-3 font-mono">authMiddleware.ts (authenticateJWT, requireAdmin)</td><td class="py-2 px-3 font-mono">AddJwtBearer() + [Authorize(Roles = "administrador")]</td></tr>
                <tr><td class="py-2 px-3 font-bold">Consultas y Búsquedas</td><td class="py-2 px-3 font-mono">Model.findAll({ where: { [Op.like] }, include })</td><td class="py-2 px-3 font-mono">_context.Objetos.Include(...).Where(o =&gt; EF.Functions.Like(...))</td></tr>
                <tr><td class="py-2 px-3 font-bold">Datos Semilla</td><td class="py-2 px-3 font-mono">backend/database/seed.ts (runSeed)</td><td class="py-2 px-3 font-mono">DbInitializer.Seed() / HasData() + Migrate()</td></tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    `;
  }

  document.addEventListener('DOMContentLoaded', () => {
    window.CampusFindLayout.renderNavbar('crud');
    window.CampusFindLayout.renderFooter();
    cargarTab();
  });
})();
