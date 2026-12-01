# 🎓 Campus Find — UGB Usulután
### Sistema Web Integral de Objetos Perdidos y Encontrados con Geolocalización GPS, Analítica en Vivo y CRUD 3FN

📍 **Sede:** Campus Regional Usulután — Universidad Gerardo Barrios (UGB, Km. 113 Carretera El Litoral, `13.34212° N, -88.41797° O`) y Parque Central Raúl Francisco Munguía (`13.34382° N, -88.43823° O`).  
⚙️ **Arquitectura:** Frontend Modular (HTML5 + CSS3 + JavaScript ES6+) · Backend API RESTful (Node.js + Express + TypeScript) · Persistencia Relacional **SQLite en 3FN (9 Tablas)** · Mapas Interactivos (**Leaflet + OpenStreetMap**) · Gráficos en Vivo (**Chart.js**).

---

## 🎯 Propósito y Flujo Completo del Sistema

**Campus Find** centraliza, geolocaliza y gestiona de principio a fin el ciclo de vida de pertenencias perdidas y encontradas en la comunidad universitaria:

> 📝 **Reporte con pin GPS** → ✨ **Detección automática de coincidencias** → 🙋 **Reclamación verificada ("Creo que es mío")** → 🛡️ **Dictamen en Panel Admin** → 🧾 **Emisión e impresión de Acta Oficial de Entrega**

---

## 🏆 Matriz de Cumplimiento de Rúbricas (10 / 10 pts)

| Criterio Oficial de la Rúbrica | Puntaje | Estado | Evidencia Implementada y Verificable |
| :--- | :---: | :---: | :--- |
| **1. Dashboard (Pantalla principal, menús)** | `1 / 1` | ✅ | Portada institucional (`/`), barra de navegación responsiva (escritorio + móvil) con menú desplegable por rol (RBAC), acceso directo a todas las vistas, KPIs en tiempo real y accesos rápidos por categoría. |
| **2. 5 Form básicos (CRUD)** | `2 / 2` | ✅ | **6 formularios básicos con CRUD completo** (*Crear, Leer, Editar, Eliminar*) en `/pages/crud/index.html`: **1) Ubicaciones GPS**, **2) Categorías**, **3) Usuarios**, **4) Tipos de Usuario**, **5) Estados de Objeto** y **6) Estados de Reclamación**. |
| **3. Búsqueda interactiva por cada formulario** | `1 / 1` | ✅ | **Los 9 formularios CRUD** (6 básicos + 3 intermedios), además de *Buscar* y *Mapa*, incorporan **búsqueda interactiva en tiempo real** (debounce 200 ms + filtros por rol/categoría/estado + contador dinámico + botón *Limpiar*). |
| **4. Validación de la información** | `2 / 2` | ✅ | **Validación doble (cliente + servidor) en todos los campos de todos los formularios:** restricciones HTML5 (`required`, `minlength`, `maxlength`, `pattern`, `min`/`max`, `type="email"`/`tel`/`date`), mensajes diferidos por campo (`:user-invalid` + `aria-invalid`), validación estricta en controladores API, prevención XSS (`escapeHtml`) e integridad referencial 3FN (`RESTRICT`/`CASCADE`). |
| **5. 3 Form intermedios (CRUD)** | `2 / 2` | ✅ | **3 formularios intermedios completos** sobre tablas transaccionales con claves foráneas en `/pages/crud/index.html`: **1) Objetos** (4 FKs), **2) Reclamaciones** (3 FKs) y **3) Entregas / Actas Oficiales** (relación 1:1 con `GET/POST/PUT/DELETE` e impresión oficial). |
| **6. Creatividad e innovación (UI/UX)** | `2 / 2` | ✅ | **Mapa GPS rediseñado** en UGB Usulután (3 modos visuales sin API key, leyenda flotante, cálculo de distancia Haversine), **3 gráficos estadísticos en vivo (Dona + 2 Barras)** en Panel Admin, **detección automática de coincidencias**, **impresión de Actas Oficiales PDF** y **exportación a CSV**. |

---

## ✨ Novedades Destacadas de la Versión Final

### 📊 1. Analítica Estadística en Tiempo Real en el Panel Admin (`/pages/admin/`)
- **🍩 Gráfico de Dona — Estado de Objetos:** Distribución en vivo de objetos *Perdidos*, *Encontrados* y *Recuperados* con indicador de tasa de recuperación (incluye respaldo automático en SVG nativo).
- **📊 Gráfico de Barras Horizontales — Zonas con Más Reportes:** Ranking dinámico de áreas del **Campus UGB Usulután** y el **Centro de Usulután**.
- **📈 Gráfico de Barras — Distribución por Categoría:** Conteo directo desde SQLite 3FN que se actualiza automáticamente al aprobar reclamos o emitir actas.

### 🗺️ 2. Mapa Interactivo Rediseñado y Calibrado en UGB Usulután (`/pages/mapa/`)
- 📌 **Coordenadas reales verificadas:** Centrado en el **Campus Regional UGB Usulután (`13.34212, -88.41797`)** con perímetro delimitado y en el **Parque Central Raúl Francisco Munguía (`13.34382, -88.43823`)**.
- 🎨 **Diseño limpio y legible:** Layout responsivo 67% mapa / 33% lista sincronizada, **leyenda flotante translúcida**, íconos circulares compactos por edificio con tooltips al pasar el mouse (sin etiquetas encimadas) y animación de pulso al seleccionar un objeto.
- 🛰️ **3 modos cartográficos 100% gratuitos (sin API key):** **🗺️ Moderno**, **🛰️ Satélite HD (Esri)** y **🌙 Modo Oscuro**.
- 🎯 **GPS real del dispositivo:** Calcula la distancia exacta en metros o kilómetros hacia cada objeto mediante la **fórmula de Haversine**.

### 🗄️ 3. Centro CRUD Integral de las 9 Tablas 3FN (`/pages/crud/`)
- **6 Formularios Básicos:** `ubicaciones`, `categorias`, `usuarios`, `tipos_usuario`, `estados`, `estados_reclamacion`.
- **3 Formularios Intermedios:** `objetos` (4 FKs), `reclamaciones` (3 FKs), `entregas` (1:1).
- **Funciones en cada mantenimiento:** Crear, Editar (con botón cancelar), Eliminar con modal de confirmación nativo (`<dialog>`), búsqueda interactiva en vivo, exportación a **CSV** e **impresión de Acta Oficial de Entrega** con membrete de UGB Usulután y líneas de firma.

### 🖥️ 4. Todas las Vistas de la Plataforma (8 Páginas Modulares)
| Ruta | Vista | Descripción |
| :--- | :--- | :--- |
| `/` | **Inicio** | Estadísticas en vivo, buscador rápido, categorías y reportes recientes. |
| `/pages/buscar/` | **Búsqueda Multicriterio** | Filtros combinables por texto, categoría, zona de Usulután y estado. |
| `/pages/mapa/` | **Mapa GPS Usulután** | Exploración geolocalizada con 3 estilos de mapa, filtros y lista sincronizada. |
| `/pages/reportar/` | **Reportar con GPS** | Formulario con selector de pin en el mapa y **alerta de coincidencias en vivo**. |
| `/pages/mis-reportes/` | **Mis Reportes** | Gestión personal: ver detalle, editar en modal nativo y eliminar reportes propios. |
| `/pages/mis-reclamaciones/` | **Mis Reclamaciones** | Seguimiento de dictamen, visualización de actas de entrega y retiro de pendientes. |
| `/pages/admin/` | **Panel Admin** | KPIs, **3 gráficos en vivo (Dona + Barras)**, gestión de reclamos y actas de entrega. |
| `/pages/crud/` | **Centro CRUD 3FN** | Los 9 mantenimientos CRUD + búsqueda en vivo + visor 3FN y equivalencia C#/EF Core. |

---

## 📐 Base de Datos Normalizada en 3FN (9 Tablas en SQLite)

1. `tipos_usuario` — Catálogo de roles RBAC (`estudiante`, `docente`, `personal`, `administrador`).
2. `usuarios` — Miembros de la comunidad universitaria con contraseñas encriptadas (`bcryptjs`).
3. `categorias` — Clasificación normalizada de pertenencias.
4. `ubicaciones` — Zonas georreferenciadas de UGB Usulután y Centro de Usulután (`latitud`, `longitud`).
5. `estados` — Ciclo de vida del objeto (`perdido`, `encontrado`, `recuperado`).
6. `estados_reclamacion` — Dictamen de validación (`pendiente`, `aprobada`, `rechazada`).
7. `objetos` — Entidad central vinculada por 4 claves foráneas + coordenadas GPS exactas.
8. `reclamaciones` — Solicitudes *"Creo que es mío"* con evidencias y estado de revisión.
9. `entregas` — Acta oficial 1:1 que cierra formalmente la devolución.

---

## 🔄 Equivalencia Técnica: Node.js + Sequelize ↔ C# ASP.NET Core + Entity Framework Core

Aunque el proyecto se ejecuta sobre **Node.js + Express + TypeScript + Sequelize (SQLite)** (con autorización de uso de SQLite), su arquitectura por capas, POO y mapeo relacional 3FN mantiene correspondencia directa con **C# ASP.NET Core + Entity Framework Core**:

| Capa / Concepto | Implementación Actual (Node + Express + Sequelize) | Equivalente en C# + ASP.NET Core + EF Core |
| :--- | :--- | :--- |
| **Contexto de BD** | `backend/database/database.ts` (`new Sequelize(...)`) | `CampusFindDbContext : DbContext` (`UseSqlite` / `UseSqlServer`) |
| **Entidades POO (9)** | `backend/models/*.ts` (`extends EntidadBase`) | `Models/*.cs` con `DbSet<T>`, `[Key]`, `[Required]`, `[ForeignKey]` |
| **Relaciones y Cascadas** | `hasMany`, `belongsTo`, `hasOne` + `onDelete` | `OnModelCreating(ModelBuilder)` + `DeleteBehavior.Restrict`/`Cascade` |
| **Controladores REST** | `backend/controllers/*Controller.ts` + `routes/*.ts` | `[ApiController] [Route("api/[controller]")] : ControllerBase` |
| **Seguridad JWT + RBAC** | `authMiddleware.ts` (`authenticateJWT`, `requireAdmin`) | `AddJwtBearer()` + `[Authorize(Roles = "administrador")]` |
| **Búsquedas Dinámicas** | `Model.findAll({ where: { [Op.like] }, include })` | `_context.Objetos.Include(...).Where(o => EF.Functions.Like(...))` |
| **Validaciones** | Validación en modelos/controladores + HTTP `400` | `DataAnnotations` (`[StringLength]`, `[EmailAddress]`) + `ModelState` |
| **Datos Semilla** | `backend/database/seed.ts` (`runSeed`) | `DbInitializer.Seed()` / `HasData()` + `Database.Migrate()` |

```csharp
public class CampusFindDbContext : DbContext
{
    public DbSet<TipoUsuario> TiposUsuario => Set<TipoUsuario>();
    public DbSet<Usuario> Usuarios => Set<Usuario>();
    public DbSet<Categoria> Categorias => Set<Categoria>();
    public DbSet<Ubicacion> Ubicaciones => Set<Ubicacion>();
    public DbSet<Estado> Estados => Set<Estado>();
    public DbSet<EstadoReclamacion> EstadosReclamacion => Set<EstadoReclamacion>();
    public DbSet<Objeto> Objetos => Set<Objeto>();
    public DbSet<Reclamacion> Reclamaciones => Set<Reclamacion>();
    public DbSet<Entrega> Entregas => Set<Entrega>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        modelBuilder.Entity<Objeto>()
            .HasOne(o => o.Categoria).WithMany(c => c.Objetos)
            .HasForeignKey(o => o.CategoriaId).OnDelete(DeleteBehavior.Restrict);

        modelBuilder.Entity<Reclamacion>()
            .HasOne(r => r.Objeto).WithMany(o => o.Reclamaciones)
            .HasForeignKey(r => r.ObjetoId).OnDelete(DeleteBehavior.Cascade);

        modelBuilder.Entity<Entrega>()
            .HasOne(e => e.Reclamacion).WithOne(r => r.Entrega)
            .HasForeignKey<Entrega>(e => e.ReclamacionId).OnDelete(DeleteBehavior.Cascade);
    }
}
```

---

## 📁 Estructura Limpia del Proyecto

```text
campus-find-ugb-usulutan/
├── index.html                   # Portada principal (Dashboard)
├── pages/                       # 7 vistas modulares (buscar, mapa, reportar, mis-reportes, mis-reclamaciones, admin, crud)
├── js/
│   ├── services/api.js          # Cliente REST + utilidades GPS (Haversine)
│   ├── components/layout.js     # Navbar, Footer, Modales <dialog>, Validaciones y Toasts
│   └── pages/                   # Controladores independientes por vista
├── css/                         # Estilos compilados, animaciones y layout responsivo del mapa
├── backend/
│   ├── controllers/             # Lógica REST + validaciones (incluye catalogoController y entregaController CRUD)
│   ├── models/                  # 9 entidades POO (Sequelize + herencia EntidadBase)
│   ├── middlewares/             # Autenticación JWT y autorización por rol (RBAC)
│   ├── routes/                  # Enrutamiento modular /api/*
│   └── database/                # Conexión SQLite y seed automático con coordenadas reales de UGB Usulután
├── server.ts                    # Servidor Express unificado (API + Frontend)
├── schema.sql & seed.sql        # Scripts SQL de referencia 3FN
└── package.json                 # Scripts (dev, build, start, seed, lint)
```

---

## 🚀 Instalación y Ejecución Local

```bash
# 1. Clonar el repositorio
git clone https://github.com/kevinsote503/campus-find-ugb-usulutan.git
cd campus-find-ugb-usulutan

# 2. Instalar dependencias
npm install

# 3. Iniciar servidor (API REST + SQLite 3FN + Frontend Web)
npm run dev
```

🌐 Abrir en el navegador: **`http://localhost:3000`** *(también compatible con Live Server en `http://127.0.0.1:5500` mientras el backend esté activo en el puerto `3000`)*.

### 👤 Cuentas de Prueba (Acceso Rápido 1-Clic en "Iniciar Sesión")
> Contraseña para todas las cuentas de prueba: **`password123`**

| Rol | Correo Institucional | Permisos Principales |
| :--- | :--- | :--- |
| 🛡️ **Administrador** | `admin@campusfind.edu` | Acceso total, Panel Admin con gráficos, Actas de Entrega y los 9 mantenimientos CRUD |
| 🎓 **Estudiante** | `estudiante@campusfind.edu` | Reportar con GPS, buscar, usar mapa y enviar reclamaciones |
| 👨‍🏫 **Docente** | `docente@campusfind.edu` | Reportar hallazgos/extravíos en aulas y gestionar reportes propios |
| 👮 **Personal de Vigilancia** | `personal@campusfind.edu` | Registro y custodia de objetos encontrados en el campus |
