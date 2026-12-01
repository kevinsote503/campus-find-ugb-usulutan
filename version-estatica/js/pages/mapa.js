/**
 * @file mapa.js
 * @description Controlador del Mapa Interactivo Moderno de Geolocalización de UGB Usulután y Centro de Usulután.
 */

(function () {
  'use strict';

  let objetos = [];
  let ubicaciones = [];
  let miUbicacionGPS = null;
  let estiloMapa = 'moderno'; // 'moderno' | 'satelite' | 'oscuro'
  let mostrarEdificios = true;
  let seleccionadoId = null;

  let map = null;
  let tileLayer = null;
  let buildingsLayer = null;
  let markersLayer = null;
  let gpsLayer = null;
  let markerById = {};

  function esc(str) {
    return window.CampusFindLayout.escapeHtml(str);
  }

  function iconoZona(u) {
    const n = (u.nombre || '').toLowerCase();
    if (n.includes('biblioteca')) return '📚';
    if (n.includes('cafeter')) return '☕';
    if (n.includes('cómputo') || n.includes('computo') || n.includes('lab')) return '💻';
    if (n.includes('cancha') || n.includes('deport')) return '⚽';
    if (n.includes('vigilancia') || n.includes('recepci')) return '🛡️';
    if (n.includes('parque')) return '🏛️';
    return '🎓';
  }

  function aplicarEstiloMapa(estilo) {
    estiloMapa = estilo;
    if (tileLayer && map) map.removeLayer(tileLayer);

    const mapEl = document.getElementById('usulutan-main-map');
    if (mapEl) {
      mapEl.classList.remove('cf-map-moderno', 'cf-map-oscuro');
    }

    if (estilo === 'satelite') {
      tileLayer = window.L.tileLayer(
        'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
        { attribution: 'Tiles &copy; Esri | Campus UGB Usulután', maxZoom: 19 }
      ).addTo(map);
    } else if (estilo === 'oscuro') {
      if (mapEl) mapEl.classList.add('cf-map-oscuro');
      tileLayer = window.L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; OpenStreetMap contributors | UGB Usulután',
        maxZoom: 19,
      }).addTo(map);
    } else {
      if (mapEl) mapEl.classList.add('cf-map-moderno');
      tileLayer = window.L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; OpenStreetMap contributors | UGB Usulután',
        maxZoom: 19,
      }).addTo(map);
    }

    const botones = [
      { id: 'btn-style-moderno', key: 'moderno' },
      { id: 'btn-style-satelite', key: 'satelite' },
      { id: 'btn-style-oscuro', key: 'oscuro' },
    ];
    botones.forEach((b) => {
      const el = document.getElementById(b.id);
      if (!el) return;
      el.className =
        b.key === estilo
          ? 'px-2.5 py-1 rounded-lg bg-blue-700 text-white font-bold text-xs cursor-pointer'
          : 'px-2.5 py-1 rounded-lg text-slate-600 hover:text-slate-900 font-semibold text-xs cursor-pointer';
    });
  }

  function obtenerFiltrados() {
    const q = (document.getElementById('map-input-texto').value || '').trim().toLowerCase();
    const est = document.getElementById('map-select-estado').value;
    const cat = document.getElementById('map-select-categoria').value;
    const ubi = document.getElementById('map-select-ubicacion').value;

    return objetos.filter((o) => {
      if (est !== 'todos' && String(o.estado_id) !== est) return false;
      if (cat !== 'todas' && String(o.categoria_id) !== cat) return false;
      if (ubi !== 'todas' && String(o.ubicacion_id) !== ubi) return false;
      if (q) {
        const mTit = (o.titulo || '').toLowerCase().includes(q);
        const mDesc = (o.descripcion || '').toLowerCase().includes(q);
        const mUbi =
          (o.ubicacion?.nombre || '').toLowerCase().includes(q) ||
          (o.ubicacion?.edificio || '').toLowerCase().includes(q);
        if (!mTit && !mDesc && !mUbi) return false;
      }
      return true;
    });
  }

  function renderizarPinesYLista() {
    if (!map) return;

    const usuario = window.CampusFindLayout.getUsuarioActual();
    const filtrados = obtenerFiltrados();
    const cPerd = filtrados.filter((o) => o.estado_id === 1).length;
    const cEnc = filtrados.filter((o) => o.estado_id === 2).length;
    const cRec = filtrados.filter((o) => o.estado_id === 3).length;

    document.getElementById('badge-count-perdidos').textContent = `🔴 Perdidos: ${cPerd}`;
    document.getElementById('badge-count-encontrados').textContent = `🟢 Encontrados: ${cEnc}`;
    document.getElementById('badge-count-recuperados').textContent = `🔵 Recuperados: ${cRec}`;
    document.getElementById('map-sidebar-count').textContent = `Objetos en el Mapa (${filtrados.length})`;

    // 1. Perímetro limpio del Campus UGB Usulután + iconos circulares compactos (sin textos encimados)
    buildingsLayer.clearLayers();
    if (mostrarEdificios) {
      window.L.circle(window.CampusFindGeo.CENTRO_CAMPUS_USULUTAN, {
        radius: 95,
        color: '#2563eb',
        weight: 2,
        dashArray: '7 6',
        fillColor: '#3b82f6',
        fillOpacity: 0.08,
      })
        .bindTooltip('🎓 Campus Regional UGB Usulután (Km. 113 Carretera El Litoral)', {
          className: 'cf-zone-tooltip',
          direction: 'top',
          sticky: true,
        })
        .addTo(buildingsLayer);

      ubicaciones.forEach((u) => {
        const lat = u.latitud ?? window.CampusFindGeo.USULUTAN_COORDS_FALLBACK[u.id]?.lat ?? 13.34212;
        const lng = u.longitud ?? window.CampusFindGeo.USULUTAN_COORDS_FALLBACK[u.id]?.lng ?? -88.41797;
        const esParque = (u.edificio || '').toLowerCase().includes('centro') || (u.nombre || '').toLowerCase().includes('parque');
        const emoji = iconoZona(u);

        const icon = window.L.divIcon({
          className: 'custom-building-pin',
          html: `<div class="cf-zone-marker ${esParque ? 'is-parque' : ''}">${emoji}</div>`,
          iconSize: [30, 30],
          iconAnchor: [15, 15],
        });

        window.L.marker([lat, lng], { icon, zIndexOffset: -50 })
          .bindTooltip(`${emoji} ${esc(u.nombre)}`, {
            className: 'cf-zone-tooltip',
            direction: 'top',
            offset: [0, -14],
          })
          .bindPopup(
            `<div style="min-width:185px;font-family:'Plus Jakarta Sans',sans-serif">
              <div style="font-weight:800;font-size:13px;color:#0f172a;margin-bottom:2px">${emoji} ${esc(u.nombre)}</div>
              <div style="font-size:11px;color:#475569;margin-bottom:4px">${esc(u.edificio)}</div>
              ${u.descripcion ? `<div style="font-size:11px;color:#64748b;margin-bottom:6px">${esc(u.descripcion)}</div>` : ''}
              <div style="font-size:10px;font-family:monospace;color:#0284c7">GPS: ${Number(lat).toFixed(5)}, ${Number(lng).toFixed(5)}</div>
            </div>`
          )
          .addTo(buildingsLayer);
      });
    }

    // 2. Pines modernos de Objetos (con animación de selección)
    markersLayer.clearLayers();
    markerById = {};

    const sidebar = document.getElementById('map-sidebar-items');
    sidebar.innerHTML = '';

    if (filtrados.length === 0) {
      sidebar.innerHTML = `
        <div class="p-8 text-center text-xs text-slate-500">
          No se hallaron objetos en esta zona de Usulután con los filtros seleccionados.
        </div>
      `;
      return;
    }

    filtrados.forEach((obj) => {
      const { lat, lng } = window.CampusFindGeo.obtenerCoordenadasObjeto(obj);
      const esDuenio = usuario && usuario.id === obj.usuario_id;
      const puedeReclamar = obj.estado_id !== 3 && !esDuenio;
      const isSelected = seleccionadoId === obj.id;

      let bgPin = '#e11d48';
      let emoji = '🔎';
      let labelEstado = 'PERDIDO';

      if (obj.estado_id === 2) {
        bgPin = '#059669';
        emoji = '📦';
        labelEstado = 'ENCONTRADO';
      } else if (obj.estado_id === 3) {
        bgPin = '#2563eb';
        emoji = '✅';
        labelEstado = 'RECUPERADO';
      }

      const pinIcon = window.L.divIcon({
        className: 'custom-object-pin',
        html: `
          <div class="cf-object-pin-wrap ${isSelected ? 'is-selected' : ''}">
            <div style="width:38px;height:38px;border-radius:9999px;background:${bgPin};border:3px solid #ffffff;box-shadow:0 8px 18px rgba(15,23,42,0.34);display:flex;align-items:center;justify-content:center;font-size:16px;position:relative;z-index:2;">
              ${emoji}
            </div>
            <div style="width:0;height:0;border-left:7px solid transparent;border-right:7px solid transparent;border-top:10px solid ${bgPin};margin-top:-2px;position:relative;z-index:2;"></div>
          </div>
        `,
        iconSize: [38, 46],
        iconAnchor: [19, 46],
        popupAnchor: [0, -44],
      });

      const marker = window.L.marker([lat, lng], { icon: pinIcon, zIndexOffset: isSelected ? 400 : 100 });

      const popupDiv = document.createElement('div');
      popupDiv.style.minWidth = '230px';
      popupDiv.innerHTML = `
        <div style="font-family:'Plus Jakarta Sans',sans-serif">
          <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:5px">
            <span style="font-size:10px;font-weight:800;color:${bgPin};background:#f8fafc;padding:2px 7px;border-radius:999px;border:1px solid #e2e8f0">${labelEstado}</span>
            <span style="font-size:10px;color:#64748b;font-weight:600">${esc(obj.categoria?.nombre || '')}</span>
          </div>
          <div style="font-size:13px;font-weight:800;color:#0f172a;margin-bottom:4px;line-height:1.3">${esc(obj.titulo)}</div>
          <div style="font-size:11px;color:#475569;margin-bottom:6px">📍 ${esc(obj.ubicacion?.nombre || 'Campus UGB Usulután')}</div>
          <div style="font-size:10px;font-family:monospace;color:#64748b;margin-bottom:10px">GPS: ${lat.toFixed(5)}, ${lng.toFixed(5)}</div>
          <div style="display:flex;gap:6px">
            <button type="button" class="btn-pop-detalle" style="flex:1;background:#0f172a;color:#fff;border:none;border-radius:8px;padding:7px 8px;font-size:11px;font-weight:700;cursor:pointer">Ver Detalle</button>
            ${
              puedeReclamar
                ? `<button type="button" class="btn-pop-reclamar" style="flex:1;background:#1d4ed8;color:#fff;border:none;border-radius:8px;padding:7px 8px;font-size:11px;font-weight:700;cursor:pointer">Creo que es mío</button>`
                : ''
            }
          </div>
        </div>
      `;

      popupDiv.querySelector('.btn-pop-detalle').addEventListener('click', () => {
        window.CampusFindLayout.abrirModalDetalle(obj);
      });
      const bRec = popupDiv.querySelector('.btn-pop-reclamar');
      if (bRec) {
        bRec.addEventListener('click', () => {
          window.CampusFindLayout.abrirModalReclamo(obj);
        });
      }

      marker.bindTooltip(esc(obj.titulo), { direction: 'top', offset: [0, -44], className: 'cf-zone-tooltip' });
      marker.bindPopup(popupDiv);
      marker.addTo(markersLayer);
      markerById[obj.id] = marker;

      // Tarjeta en la lista lateral sincronizada
      const distKm = miUbicacionGPS
        ? window.CampusFindGeo.calcularDistanciaKm(miUbicacionGPS.lat, miUbicacionGPS.lng, lat, lng)
        : null;

      const card = document.createElement('div');
      card.className = `p-3.5 rounded-2xl border transition-all cursor-pointer ${
        isSelected
          ? 'border-blue-600 bg-blue-50/70 shadow-xs'
          : 'border-slate-200 bg-white hover:border-blue-300 hover:bg-slate-50/70'
      }`;
      card.innerHTML = `
        <div class="flex items-center justify-between gap-2 mb-1">
          <span class="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full border ${
            obj.estado_id === 1
              ? 'bg-rose-50 text-rose-700 border-rose-200'
              : obj.estado_id === 2
              ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
              : 'bg-blue-50 text-blue-700 border-blue-200'
          }">${labelEstado}</span>
          <span class="text-[10px] font-mono text-slate-400">${lat.toFixed(4)}, ${lng.toFixed(4)}</span>
        </div>
        <h3 class="font-bold text-xs sm:text-sm text-slate-900 line-clamp-1">${esc(obj.titulo)}</h3>
        <p class="mt-1 text-[11px] text-slate-600 truncate">📍 ${esc(obj.ubicacion?.nombre || 'Campus UGB Usulután')}</p>
        ${
          distKm !== null
            ? `<div class="mt-1 text-[11px] font-semibold text-blue-700">📏 A ${
                distKm < 1 ? Math.round(distKm * 1000) + ' metros' : distKm.toFixed(2) + ' km'
              } de tu GPS</div>`
            : ''
        }
        <div class="mt-2 pt-2 border-t border-slate-100 flex items-center justify-between">
          <button type="button" class="btn-item-ver text-[11px] font-bold text-slate-700 hover:text-blue-700 cursor-pointer">Ver detalles</button>
          ${
            puedeReclamar
              ? `<button type="button" class="btn-item-rec px-2.5 py-1 rounded-lg bg-blue-700 hover:bg-blue-800 text-white text-[11px] font-bold cursor-pointer">Creo que es mío</button>`
              : esDuenio
              ? `<span class="text-[10px] font-semibold text-slate-400">Tu reporte</span>`
              : ''
          }
        </div>
      `;

      card.addEventListener('click', () => {
        seleccionadoId = obj.id;
        map.flyTo([lat, lng], 19, { duration: 0.85 });
        renderizarPinesYLista();
        setTimeout(() => {
          const m = markerById[obj.id];
          if (m) m.openPopup();
        }, 400);
      });

      card.querySelector('.btn-item-ver').addEventListener('click', (e) => {
        e.stopPropagation();
        window.CampusFindLayout.abrirModalDetalle(obj);
      });
      const btnItemRec = card.querySelector('.btn-item-rec');
      if (btnItemRec) {
        btnItemRec.addEventListener('click', (e) => {
          e.stopPropagation();
          window.CampusFindLayout.abrirModalReclamo(obj);
        });
      }

      sidebar.appendChild(card);
    });
  }

  document.addEventListener('DOMContentLoaded', async () => {
    window.CampusFindLayout.renderNavbar('mapa');
    window.CampusFindLayout.renderFooter();

    const mapContainer = document.getElementById('usulutan-main-map');
    if (!window.L || !mapContainer) {
      window.CampusFindLayout.showToast('No se pudo inicializar el motor de mapas Leaflet.', 'error');
      return;
    }

    map = window.L.map(mapContainer, {
      center: window.CampusFindGeo.CENTRO_CAMPUS_USULUTAN,
      zoom: 18,
      zoomControl: true,
    });

    aplicarEstiloMapa('moderno');

    buildingsLayer = window.L.layerGroup().addTo(map);
    markersLayer = window.L.layerGroup().addTo(map);
    gpsLayer = window.L.layerGroup().addTo(map);

    setTimeout(() => {
      if (map) map.invalidateSize();
    }, 250);

    const sidebar = document.getElementById('map-sidebar-items');
    sidebar.innerHTML = `<div class="p-8 text-center text-xs text-slate-400">Cargando objetos geolocalizados en UGB Usulután...</div>`;

    try {
      const [resObj, resCat, resUbi] = await Promise.all([
        window.CampusFindAPI.objetos.listar(100),
        window.CampusFindAPI.categorias.listar(),
        window.CampusFindAPI.ubicaciones.listar(),
      ]);

      objetos = resObj.objetos || [];
      ubicaciones = resUbi.ubicaciones || [];

      const selCat = document.getElementById('map-select-categoria');
      (resCat.categorias || []).forEach((c) => {
        const opt = document.createElement('option');
        opt.value = String(c.id);
        opt.textContent = c.nombre;
        selCat.appendChild(opt);
      });

      const selUbi = document.getElementById('map-select-ubicacion');
      ubicaciones.forEach((u) => {
        const opt = document.createElement('option');
        opt.value = String(u.id);
        opt.textContent = `${u.nombre} (${u.edificio})`;
        selUbi.appendChild(opt);
      });

      renderizarPinesYLista();
    } catch (err) {
      console.error('Error cargando mapa:', err);
      sidebar.innerHTML = `
        <div class="p-6 text-center text-xs text-rose-700 bg-rose-50 rounded-xl border border-rose-200">
          ${esc(err.message || 'No se pudieron cargar los datos del mapa.')}
        </div>
      `;
    }

    // Eventos de filtros
    document.getElementById('map-input-texto').addEventListener('input', renderizarPinesYLista);
    ['map-select-estado', 'map-select-categoria', 'map-select-ubicacion'].forEach((id) => {
      const el = document.getElementById(id);
      el.addEventListener('change', () => {
        if (id === 'map-select-ubicacion' && el.value !== 'todas') {
          const u = ubicaciones.find((x) => String(x.id) === el.value);
          if (u) {
            const lat = u.latitud ?? window.CampusFindGeo.USULUTAN_COORDS_FALLBACK[u.id]?.lat ?? 13.34212;
            const lng = u.longitud ?? window.CampusFindGeo.USULUTAN_COORDS_FALLBACK[u.id]?.lng ?? -88.41797;
            map.flyTo([lat, lng], 19, { duration: 0.9 });
          }
        }
        renderizarPinesYLista();
      });
    });

    // Botones de navegación rápida en Usulután
    document.getElementById('btn-fly-campus').addEventListener('click', () => {
      map.flyTo(window.CampusFindGeo.CENTRO_CAMPUS_USULUTAN, 18, { duration: 0.9 });
    });
    document.getElementById('btn-fly-centro').addEventListener('click', () => {
      map.flyTo(window.CampusFindGeo.CENTRO_CIUDAD_USULUTAN, 17, { duration: 0.9 });
    });
    document.getElementById('btn-fly-general').addEventListener('click', () => {
      map.flyTo(window.CampusFindGeo.VISTA_GENERAL_USULUTAN, 15, { duration: 0.9 });
    });

    // Selector de estilo visual (Moderno / Satélite / Oscuro)
    document.getElementById('btn-style-moderno').addEventListener('click', () => aplicarEstiloMapa('moderno'));
    document.getElementById('btn-style-satelite').addEventListener('click', () => aplicarEstiloMapa('satelite'));
    document.getElementById('btn-style-oscuro').addEventListener('click', () => aplicarEstiloMapa('oscuro'));

    const btnEdificios = document.getElementById('btn-toggle-edificios');
    btnEdificios.addEventListener('click', () => {
      mostrarEdificios = !mostrarEdificios;
      btnEdificios.textContent = mostrarEdificios ? '🏫 Zonas: ON' : '🏫 Zonas: OFF';
      btnEdificios.className = mostrarEdificios
        ? 'px-3 py-1.5 rounded-xl font-semibold border border-slate-200 bg-slate-800 text-white text-xs cursor-pointer'
        : 'px-3 py-1.5 rounded-xl font-semibold border border-slate-200 bg-white hover:bg-slate-100 text-slate-700 text-xs cursor-pointer';
      renderizarPinesYLista();
    });

    document.getElementById('btn-reset-mapa').addEventListener('click', () => {
      document.getElementById('map-input-texto').value = '';
      document.getElementById('map-select-estado').value = 'todos';
      document.getElementById('map-select-categoria').value = 'todas';
      document.getElementById('map-select-ubicacion').value = 'todas';
      seleccionadoId = null;
      map.flyTo(window.CampusFindGeo.CENTRO_CAMPUS_USULUTAN, 18, { duration: 0.9 });
      renderizarPinesYLista();
    });

    // Botón de Geolocalización GPS real
    document.getElementById('btn-activar-gps').addEventListener('click', () => {
      const banner = document.getElementById('gps-status-banner');
      banner.style.display = 'flex';
      banner.textContent = '🛰️ Localizando tu posición GPS actual...';

      const posicionarEnMapa = (lat, lng, textoBanner) => {
        miUbicacionGPS = { lat, lng };
        gpsLayer.clearLayers();
        window.L.circle([lat, lng], {
          radius: 35,
          color: '#0284c7',
          fillColor: '#38bdf8',
          fillOpacity: 0.22,
        }).addTo(gpsLayer);

        window.L.marker([lat, lng])
          .addTo(gpsLayer)
          .bindPopup(`<strong>📍 Tu Ubicación GPS</strong><br/>${lat.toFixed(5)}, ${lng.toFixed(5)}`)
          .openPopup();

        map.flyTo([lat, lng], 18, { duration: 1.0 });
        banner.textContent = textoBanner;
        renderizarPinesYLista();
      };

      if (!navigator.geolocation) {
        posicionarEnMapa(
          13.34212,
          -88.41797,
          '📍 Geolocalización establecida en el Campus UGB Usulután (13.34212, -88.41797).'
        );
        return;
      }

      navigator.geolocation.getCurrentPosition(
        (pos) => {
          posicionarEnMapa(
            pos.coords.latitude,
            pos.coords.longitude,
            `✅ GPS Activo (${pos.coords.latitude.toFixed(5)}, ${pos.coords.longitude.toFixed(5)}) — Distancias actualizadas en la lista.`
          );
        },
        () => {
          posicionarEnMapa(
            13.34212,
            -88.41797,
            '📍 Geolocalización establecida en el Campus Regional UGB Usulután (13.34212, -88.41797).'
          );
        },
        { enableHighAccuracy: true, timeout: 5000 }
      );
    });
  });
})();
