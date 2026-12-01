/**
 * @file admin.js
 * @description Controlador del Panel de Administración (validación de reclamaciones y actas de entrega).
 */

(function () {
  'use strict';

  let filtroEstado = 'todos';
  let filtroTexto = '';
  let chartEstados = null;
  let chartZonas = null;
  let chartCategorias = null;

  function destroyCharts() {
    if (chartEstados) {
      chartEstados.destroy();
      chartEstados = null;
    }
    if (chartZonas) {
      chartZonas.destroy();
      chartZonas = null;
    }
    if (chartCategorias) {
      chartCategorias.destroy();
      chartCategorias = null;
    }
  }

  function renderDonaSVGFallback(container, stats) {
    const p = Number(stats.totalPerdidos ?? 0);
    const e = Number(stats.totalEncontrados ?? 0);
    const r = Number(stats.totalRecuperados ?? 0);
    const total = Math.max(p + e + r, 1);
    const C = 2 * Math.PI * 56;
    const lp = (p / total) * C;
    const le = (e / total) * C;
    const lr = (r / total) * C;

    container.innerHTML = `
      <div style="display:flex;flex-direction:column;align-items:center;justify-content:center;height:100%;gap:10px">
        <svg viewBox="0 0 160 160" style="width:165px;height:165px;transform:rotate(-90deg)">
          <circle cx="80" cy="80" r="56" fill="none" stroke="#e2e8f0" stroke-width="22"></circle>
          <circle cx="80" cy="80" r="56" fill="none" stroke="#e11d48" stroke-width="22" stroke-dasharray="${lp} ${C}" stroke-dashoffset="0"></circle>
          <circle cx="80" cy="80" r="56" fill="none" stroke="#059669" stroke-width="22" stroke-dasharray="${le} ${C}" stroke-dashoffset="${-lp}"></circle>
          <circle cx="80" cy="80" r="56" fill="none" stroke="#2563eb" stroke-width="22" stroke-dasharray="${lr} ${C}" stroke-dashoffset="${-(lp + le)}"></circle>
        </svg>
        <div style="display:flex;gap:12px;font-size:11px;font-weight:700;flex-wrap:wrap;justify-content:center">
          <span style="color:#e11d48">● Perdidos (${p})</span>
          <span style="color:#059669">● Encontrados (${e})</span>
          <span style="color:#2563eb">● Recuperados (${r})</span>
        </div>
      </div>
    `;
  }

  function renderGraficosAdmin(stats, objetos) {
    destroyCharts();

    if (typeof window.Chart === 'undefined') {
      const wrapEst = document.getElementById('chart-admin-estados')?.parentElement;
      if (wrapEst) renderDonaSVGFallback(wrapEst, stats);
      return;
    }

    // 1. Gráfico de Dona: Perdidos vs Encontrados vs Recuperados
    const ctxEst = document.getElementById('chart-admin-estados');
    if (ctxEst) {
      try {
        chartEstados = new window.Chart(ctxEst, {
          type: 'doughnut',
          data: {
            labels: ['Perdidos', 'Encontrados', 'Recuperados'],
            datasets: [
              {
                data: [
                  stats.totalPerdidos ?? 0,
                  stats.totalEncontrados ?? 0,
                  stats.totalRecuperados ?? 0,
                ],
                backgroundColor: ['#e11d48', '#059669', '#2563eb'],
                borderColor: '#ffffff',
                borderWidth: 3,
                hoverOffset: 6,
              },
            ],
          },
          options: {
            responsive: true,
            maintainAspectRatio: false,
            cutout: '64%',
            plugins: {
              legend: {
                position: 'bottom',
                labels: { usePointStyle: true, padding: 14, font: { family: 'Plus Jakarta Sans', size: 11, weight: 'bold' } },
              },
            },
          },
        });
      } catch {
        if (ctxEst.parentElement) renderDonaSVGFallback(ctxEst.parentElement, stats);
      }
    }

    // 2. Gráfico de Barras Horizontales: Zonas de UGB Usulután y Centro
    const conteoZonas = {};
    objetos.forEach((o) => {
      const nombre = o.ubicacion?.nombre || 'Campus UGB Usulután';
      conteoZonas[nombre] = (conteoZonas[nombre] || 0) + 1;
    });
    const topZonas = Object.entries(conteoZonas)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 7);

    const ctxZon = document.getElementById('chart-admin-zonas');
    if (ctxZon) {
      chartZonas = new window.Chart(ctxZon, {
        type: 'bar',
        data: {
          labels: topZonas.map(([k]) => (k.length > 26 ? k.slice(0, 24) + '…' : k)),
          datasets: [
            {
              label: 'Reportes',
              data: topZonas.map(([, v]) => v),
              backgroundColor: '#4f46e5',
              borderRadius: 8,
              maxBarThickness: 24,
            },
          ],
        },
        options: {
          indexAxis: 'y',
          responsive: true,
          maintainAspectRatio: false,
          scales: {
            x: { beginAtZero: true, ticks: { stepSize: 1, precision: 0 }, grid: { color: '#f1f5f9' } },
            y: { grid: { display: false }, ticks: { font: { family: 'Plus Jakarta Sans', size: 11 } } },
          },
          plugins: { legend: { display: false } },
        },
      });
    }

    // 3. Gráfico de Barras: Distribución por Categoría
    const conteoCat = {};
    objetos.forEach((o) => {
      const nombre = o.categoria?.nombre || 'General';
      conteoCat[nombre] = (conteoCat[nombre] || 0) + 1;
    });
    const topCat = Object.entries(conteoCat).sort((a, b) => b[1] - a[1]);

    const ctxCat = document.getElementById('chart-admin-categorias');
    if (ctxCat) {
      chartCategorias = new window.Chart(ctxCat, {
        type: 'bar',
        data: {
          labels: topCat.map(([k]) => (k.length > 16 ? k.slice(0, 14) + '…' : k)),
          datasets: [
            {
              label: 'Objetos',
              data: topCat.map(([, v]) => v),
              backgroundColor: ['#0284c7', '#7c3aed', '#059669', '#d97706', '#e11d48', '#0891b2', '#4f46e5'],
              borderRadius: 8,
              maxBarThickness: 34,
            },
          ],
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          scales: {
            y: { beginAtZero: true, ticks: { stepSize: 1, precision: 0 }, grid: { color: '#f1f5f9' } },
            x: { grid: { display: false }, ticks: { font: { family: 'Plus Jakarta Sans', size: 10 } } },
          },
          plugins: { legend: { display: false } },
        },
      });
    }
  }

  function esc(str) {
    return window.CampusFindLayout.escapeHtml(str);
  }

  function formatFecha(fechaStr) {
    try {
      return new Date(fechaStr).toLocaleDateString('es-ES', { day: 'numeric', month: 'short', year: 'numeric' });
    } catch {
      return fechaStr || '';
    }
  }

  function badgeReclamacion(id) {
    if (id === 2) return `<span class="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">Aprobada</span>`;
    if (id === 3) return `<span class="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-rose-50 text-rose-700 border border-rose-200">Rechazada</span>`;
    return `<span class="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-amber-50 text-amber-800 border border-amber-200">Pendiente</span>`;
  }

  async function renderAdminDashboard() {
    const root = document.getElementById('admin-root');

    if (!window.CampusFindLayout.esAdminActual()) {
      root.innerHTML = `
        <div class="p-12 text-center bg-white rounded-3xl border border-slate-200 space-y-4">
          <div class="w-12 h-12 rounded-2xl bg-purple-50 text-purple-700 flex items-center justify-center mx-auto">
            <i data-lucide="shield-alert" class="w-6 h-6"></i>
          </div>
          <h2 class="text-lg font-extrabold text-slate-900">Acceso exclusivo para Administradores</h2>
          <p class="text-xs sm:text-sm text-slate-500 max-w-md mx-auto">
            Inicia sesión con la cuenta institucional de Administrador (<code class="font-mono font-bold">admin@campusfind.edu</code>) para gestionar reclamaciones y actas de entrega.
          </p>
          <button id="btn-admin-login" type="button" class="px-5 py-2.5 rounded-xl bg-purple-700 hover:bg-purple-800 text-white text-xs sm:text-sm font-bold cursor-pointer">
            Iniciar Sesión como Administrador
          </button>
        </div>
      `;
      document.getElementById('btn-admin-login').addEventListener('click', () => {
        window.CampusFindLayout.abrirModalAuth();
      });
      window.CampusFindLayout.refreshIcons();
      return;
    }

    try {
      const [resStats, resRec, resEnt, resObj] = await Promise.all([
        window.CampusFindAPI.stats.obtener(),
        window.CampusFindAPI.reclamaciones.listar({
          texto: filtroTexto || undefined,
          estado_reclamacion_id: filtroEstado !== 'todos' ? filtroEstado : undefined,
        }),
        window.CampusFindAPI.entregas.listar(),
        window.CampusFindAPI.objetos.listar(200),
      ]);

      const stats = resStats.estadisticas || {};
      const reclamaciones = resRec.reclamaciones || [];
      const entregas = resEnt.entregas || [];
      const objetos = resObj.objetos || [];

      root.innerHTML = `
        <div class="space-y-6">
          <!-- KPIs -->
          <div class="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div class="p-5 rounded-2xl bg-white border border-slate-200 shadow-xs">
              <p class="text-xs font-semibold text-slate-500">Total Objetos</p>
              <p class="text-2xl font-black text-slate-900 mt-1">${stats.totalObjetos ?? 0}</p>
            </div>
            <div class="p-5 rounded-2xl bg-white border border-amber-200 shadow-xs">
              <p class="text-xs font-semibold text-amber-700">Reclamos Pendientes</p>
              <p class="text-2xl font-black text-amber-700 mt-1">${stats.reclamacionesPendientes ?? 0}</p>
            </div>
            <div class="p-5 rounded-2xl bg-white border border-emerald-200 shadow-xs">
              <p class="text-xs font-semibold text-emerald-700">Reclamos Aprobados</p>
              <p class="text-2xl font-black text-emerald-700 mt-1">${stats.reclamacionesAprobadas ?? 0}</p>
            </div>
            <div class="p-5 rounded-2xl bg-white border border-blue-200 shadow-xs">
              <p class="text-xs font-semibold text-blue-700">Actas de Entrega</p>
              <p class="text-2xl font-black text-blue-700 mt-1">${stats.totalEntregas ?? 0}</p>
            </div>
          </div>

          <!-- Analítica Visual en Tiempo Real (Chart.js + SQLite) -->
          <section class="grid grid-cols-1 lg:grid-cols-3 gap-5">
            <div class="p-5 rounded-3xl bg-white border border-slate-200 shadow-xs flex flex-col">
              <div class="flex items-center justify-between gap-2 mb-3">
                <div>
                  <h2 class="font-extrabold text-sm text-slate-900">Estado de Objetos</h2>
                  <p class="text-[11px] text-slate-500">Perdidos vs. Encontrados vs. Recuperados</p>
                </div>
                <span class="px-2.5 py-1 rounded-full text-[11px] font-bold bg-blue-50 text-blue-700 border border-blue-200">
                  ${stats.tasaRecuperacion ?? 0}% recup.
                </span>
              </div>
              <div style="position:relative;height:240px;width:100%">
                <canvas id="chart-admin-estados"></canvas>
              </div>
            </div>

            <div class="p-5 rounded-3xl bg-white border border-slate-200 shadow-xs flex flex-col">
              <div class="mb-3">
                <h2 class="font-extrabold text-sm text-slate-900">Zonas con Más Reportes</h2>
                <p class="text-[11px] text-slate-500">Campus UGB Usulután y Centro de Usulután</p>
              </div>
              <div style="position:relative;height:240px;width:100%">
                <canvas id="chart-admin-zonas"></canvas>
              </div>
            </div>

            <div class="p-5 rounded-3xl bg-white border border-slate-200 shadow-xs flex flex-col">
              <div class="mb-3">
                <h2 class="font-extrabold text-sm text-slate-900">Distribución por Categoría</h2>
                <p class="text-[11px] text-slate-500">Pertenencias registradas en SQLite 3FN</p>
              </div>
              <div style="position:relative;height:240px;width:100%">
                <canvas id="chart-admin-categorias"></canvas>
              </div>
            </div>
          </section>

          <!-- Tabla de Reclamaciones -->
          <section class="bg-white rounded-3xl border border-slate-200 shadow-xs overflow-hidden">
            <div class="p-5 border-b border-slate-100 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 class="font-extrabold text-base sm:text-lg text-slate-900">Solicitudes de Reclamación (${reclamaciones.length})</h2>
                <p class="text-xs text-slate-500">Aprueba o rechaza evidencias y registra entregas oficiales</p>
              </div>
              <div class="flex flex-wrap items-center gap-2">
                <input id="admin-search-rec" type="text" value="${esc(filtroTexto)}" placeholder="Buscar evidencia..." class="text-xs px-3 py-2 rounded-xl border border-slate-300 outline-none focus:border-purple-600" />
                <select id="admin-filter-rec" class="text-xs p-2 rounded-xl border border-slate-300 bg-white outline-none">
                  <option value="todos" ${filtroEstado === 'todos' ? 'selected' : ''}>Todos los estados</option>
                  <option value="1" ${filtroEstado === '1' ? 'selected' : ''}>Pendientes</option>
                  <option value="2" ${filtroEstado === '2' ? 'selected' : ''}>Aprobadas</option>
                  <option value="3" ${filtroEstado === '3' ? 'selected' : ''}>Rechazadas</option>
                </select>
              </div>
            </div>

            <div class="overflow-x-auto">
              <table class="w-full text-left border-collapse text-xs sm:text-sm">
                <thead>
                  <tr class="bg-slate-50 border-b border-slate-200 text-[11px] uppercase tracking-wider text-slate-500">
                    <th class="py-3 px-4">ID</th>
                    <th class="py-3 px-4">Objeto</th>
                    <th class="py-3 px-4">Solicitante</th>
                    <th class="py-3 px-4">Evidencia</th>
                    <th class="py-3 px-4">Estado</th>
                    <th class="py-3 px-4 text-right">Acciones</th>
                  </tr>
                </thead>
                <tbody id="admin-claims-tbody" class="divide-y divide-slate-100"></tbody>
              </table>
            </div>
          </section>

          <!-- Historial de Actas de Entrega -->
          <section class="bg-white rounded-3xl border border-slate-200 shadow-xs overflow-hidden">
            <div class="p-5 border-b border-slate-100">
              <h2 class="font-extrabold text-base sm:text-lg text-slate-900">Historial de Actas de Entrega Oficial (${entregas.length})</h2>
              <p class="text-xs text-slate-500">Registro auditable de pertenencias devueltas a sus propietarios</p>
            </div>
            <div class="overflow-x-auto">
              <table class="w-full text-left border-collapse text-xs sm:text-sm">
                <thead>
                  <tr class="bg-slate-50 border-b border-slate-200 text-[11px] uppercase tracking-wider text-slate-500">
                    <th class="py-3 px-4">Acta #</th>
                    <th class="py-3 px-4">Objeto Recuperado</th>
                    <th class="py-3 px-4">Entregado a</th>
                    <th class="py-3 px-4">Fecha</th>
                    <th class="py-3 px-4">Observaciones</th>
                  </tr>
                </thead>
                <tbody id="admin-deliveries-tbody" class="divide-y divide-slate-100"></tbody>
              </table>
            </div>
          </section>
        </div>
      `;

      // Poblar tabla reclamaciones
      const claimsTbody = document.getElementById('admin-claims-tbody');
      if (reclamaciones.length === 0) {
        claimsTbody.innerHTML = `<tr><td colspan="6" class="py-8 text-center text-slate-400">No hay reclamaciones que coincidan con el filtro.</td></tr>`;
      } else {
        reclamaciones.forEach((rec) => {
          const tr = document.createElement('tr');
          tr.className = 'hover:bg-slate-50/80';
          tr.innerHTML = `
            <td class="py-3 px-4 font-mono text-xs text-slate-500">#${rec.id}</td>
            <td class="py-3 px-4">
              <p class="font-bold text-slate-900">${esc(rec.objeto?.titulo || 'Objeto')}</p>
              <p class="text-[11px] text-slate-500">${esc(rec.objeto?.ubicacion?.edificio || '')}</p>
            </td>
            <td class="py-3 px-4">
              <p class="font-semibold text-slate-800">${esc(rec.usuario?.nombre || 'Usuario')}</p>
              <p class="text-[11px] text-slate-500">${esc(rec.usuario?.correo || '')}</p>
            </td>
            <td class="py-3 px-4 max-w-xs">
              <p class="text-xs text-slate-600 line-clamp-2" title="${esc(rec.descripcion)}">${esc(rec.descripcion)}</p>
            </td>
            <td class="py-3 px-4">${badgeReclamacion(rec.estado_reclamacion_id)}</td>
            <td class="py-3 px-4 text-right">
              <div class="inline-flex items-center gap-1.5 flex-wrap justify-end">
                ${
                  rec.estado_reclamacion_id === 1
                    ? `<button type="button" class="btn-aprobar px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-bold cursor-pointer">Aprobar</button>
                       <button type="button" class="btn-rechazar px-2.5 py-1 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-[11px] font-bold cursor-pointer">Rechazar</button>`
                    : ''
                }
                ${
                  !rec.entrega && rec.estado_reclamacion_id !== 3
                    ? `<button type="button" class="btn-entregar px-2.5 py-1 rounded-lg bg-blue-700 hover:bg-blue-800 text-white text-[11px] font-bold cursor-pointer">Emitir Acta</button>`
                    : rec.entrega
                    ? `<span class="text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded">✓ Entregado (#${rec.entrega.id})</span>`
                    : ''
                }
              </div>
            </td>
          `;

          const btnAprobar = tr.querySelector('.btn-aprobar');
          if (btnAprobar) {
            btnAprobar.addEventListener('click', async () => {
              try {
                await window.CampusFindAPI.reclamaciones.actualizarEstado(rec.id, 2);
                window.CampusFindLayout.showToast('Reclamación aprobada correctamente.', 'success');
                renderAdminDashboard();
              } catch (err) {
                window.CampusFindLayout.showToast(err.message, 'error');
              }
            });
          }

          const btnRechazar = tr.querySelector('.btn-rechazar');
          if (btnRechazar) {
            btnRechazar.addEventListener('click', async () => {
              try {
                await window.CampusFindAPI.reclamaciones.actualizarEstado(rec.id, 3);
                window.CampusFindLayout.showToast('Reclamación rechazada.', 'info');
                renderAdminDashboard();
              } catch (err) {
                window.CampusFindLayout.showToast(err.message, 'error');
              }
            });
          }

          const btnEntregar = tr.querySelector('.btn-entregar');
          if (btnEntregar) {
            btnEntregar.addEventListener('click', () => {
              window.CampusFindLayout.abrirModalEntrega(rec, renderAdminDashboard);
            });
          }

          claimsTbody.appendChild(tr);
        });
      }

      // Poblar tabla entregas
      const delTbody = document.getElementById('admin-deliveries-tbody');
      if (entregas.length === 0) {
        delTbody.innerHTML = `<tr><td colspan="5" class="py-8 text-center text-slate-400">Aún no se han registrado actas de entrega.</td></tr>`;
      } else {
        entregas.forEach((ent) => {
          const tr = document.createElement('tr');
          tr.className = 'hover:bg-slate-50/80';
          tr.innerHTML = `
            <td class="py-3 px-4 font-mono font-bold text-blue-700">#${ent.id}</td>
            <td class="py-3 px-4 font-bold text-slate-900">${esc(ent.reclamacion?.objeto?.titulo || 'Objeto')}</td>
            <td class="py-3 px-4">
              <p class="font-semibold text-slate-800">${esc(ent.reclamacion?.usuario?.nombre || 'Propietario')}</p>
              <p class="text-[11px] text-slate-500">${esc(ent.reclamacion?.usuario?.correo || '')}</p>
            </td>
            <td class="py-3 px-4 text-xs text-slate-600">${esc(formatFecha(ent.fecha))}</td>
            <td class="py-3 px-4 text-xs text-slate-600 max-w-sm">${esc(ent.observaciones)}</td>
          `;
          delTbody.appendChild(tr);
        });
      }

      // Eventos de búsqueda y filtro
      let timer = null;
      document.getElementById('admin-search-rec').addEventListener('input', (e) => {
        filtroTexto = e.target.value;
        clearTimeout(timer);
        timer = setTimeout(renderAdminDashboard, 250);
      });
      document.getElementById('admin-filter-rec').addEventListener('change', (e) => {
        filtroEstado = e.target.value;
        renderAdminDashboard();
      });

      renderGraficosAdmin(stats, objetos);
      window.CampusFindLayout.refreshIcons();
    } catch (err) {
      root.innerHTML = `
        <div class="p-8 text-center bg-white rounded-2xl border border-rose-200 text-rose-700 text-sm font-semibold">
          ${esc(err.message || 'No se pudo cargar el panel administrativo.')}
        </div>
      `;
    }
  }

  document.addEventListener('DOMContentLoaded', () => {
    window.CampusFindLayout.renderNavbar('admin');
    window.CampusFindLayout.renderFooter();
    renderAdminDashboard();
  });
})();
