# 🎓 Campus Find — Usulután
### Sistema Web Integral de Objetos Perdidos y Encontrados con Geolocalización GPS en Tiempo Real

📍 **Sede:** Campus Regional Usulután — Universidad Gerardo Barrios (UGB, Km. 113 Carretera El Litoral) y Centro de Usulután, El Salvador.  
⚙️ **Arquitectura:** Frontend Modular (HTML5 + CSS3 + JavaScript ES6+) · Backend API RESTful (Node.js + Express + TypeScript) · Persistencia Relacional **SQLite en 3FN (9 Tablas)** · Mapas Interactivos (**Leaflet + OpenStreetMap**).

---

## 🎯 Propósito del Proyecto

**Campus Find** resuelve una necesidad real de la comunidad universitaria: centralizar, geolocalizar y dar seguimiento formal a pertenencias perdidas y encontradas dentro del campus y sus alrededores. El sistema cubre el **ciclo de vida completo** de cada objeto:

> 📝 **Reporte con GPS** → ✨ **Detección automática de coincidencias** → 🙋 **Reclamación verificada ("Creo que es mío")** → 🛡️ **Validación por Administración/Vigilancia** → 🧾 **Emisión de Acta Oficial de Entrega**

---

## 🏆 Cumplimiento de Rúbricas de Evaluación

| Criterio de Rúbrica | Estado | Evidencia Implementada en el Proyecto |
| :--- | :---: | :--- |
| **📐 Base de Datos Normalizada (1FN, 2FN y 3FN)** | ✅ | Esquema relacional de **9 tablas independientes** en SQLite sin redundancias ni dependencias transitivas, con llaves primarias (`PK`), llaves foráneas (`FK`), restricciones `RESTRICT` / `CASCADE` e integridad referencial activa (`PRAGMA foreign_keys = ON`). |
| **🧱 Programación Orientada a Objetos (POO)** | ✅ | Modelos organizados en clases TypeScript/Sequelize con **herencia** (`EntidadBase`), **encapsulación** (protección y hash de contraseñas con `bcryptjs`), **polimorfismo** y asociaciones relacionales explícitas. |
| **🌐 Arquitectura API RESTful Completa** | ✅ | Más de **25 endpoints REST** organizados por controladores, rutas y middlewares (`/auth`, `/objetos`, `/categorias`, `/ubicaciones`, `/usuarios`, `/reclamaciones`, `/entregas`, `/stats`), con códigos HTTP semánticos (`200`, `201`, `400`, `401`, `403`, `404`, `500`). |
| **⚙️ 5+ Formularios Básicos (CRUD Completo)** | ✅ | **6 mantenimientos básicos completos** (Crear, Leer, Actualizar, Eliminar) en el Centro CRUD: *Ubicaciones GPS*, *Categorías*, *Usuarios*, *Tipos de Usuario*, *Estados de Objeto* y *Estados de Reclamación*. |
| **🔗 3 Formularios Intermedios (CRUD Completo)** | ✅ | **3 mantenimientos transaccionales completos** con claves foráneas en el Centro CRUD: *Objetos* (4 FKs), *Reclamaciones* (3 FKs) y *Actas de Entrega* (1:1), con creación, edición, eliminación e impresión oficial de acta. |
| **🔍 Búsqueda Interactiva por Cada Formulario** | ✅ | **Todos los 9 formularios CRUD** incluyen barra de búsqueda interactiva en tiempo real (debounce + filtros por rol/categoría/estado + botón *Limpiar* + contador de resultados + exportación CSV). |
| **✅ Validación Total de la Información** | ✅ | Validación doble (cliente + servidor) en **todos los campos de todos los formularios**: restricciones HTML5 (`required`, `minlength`, `maxlength`, `pattern`, `min`/`max`, `type="email"`/`tel`/`date`), mensajes diferidos por campo (`:user-invalid` + `aria-invalid`) y validación estricta + integridad 3FN en cada controlador del backend. |
| **🔐 Autenticación y Roles (RBAC + JWT)** | ✅ | Autenticación mediante **JSON Web Tokens (JWT)** y control de acceso basado en **4 roles institucionales**: *Estudiante*, *Docente*, *Personal de Seguridad* y *Administrador*. |
| **🗺️ Innovación Tecnológica (Geolocalización Real)** | ✅ | Mapa interactivo calibrado con coordenadas reales del **Campus UGB Usulután** y el **Parque Central Raúl Francisco Munguía**, cálculo de distancias en vivo (**fórmula de Haversine**) y selector de coordenadas GPS al reportar. |
| **🎨 Diseño UI/UX, Accesibilidad y Validaciones** | ✅ | Interfaz moderna y responsiva, **modales nativos `<dialog>`**, prevención de **XSS** mediante escape HTML, validación diferida de formularios, notificaciones flotantes (*toasts*) y manejo amigable de errores. |
| **📄 Documentación y Facilidad de Evaluación** | ✅ | Scripts de esquema (`schema.sql`), semilla automática (`seed.ts`), visor en vivo del esquema 3FN dentro de la web y acceso rápido de 1 clic por rol para pruebas del docente. |

---

## ✨ Novedades y Mejoras Destacadas de Esta Versión

### 🗺️ 1. Mapa Interactivo Calibrado al Campus UGB Usulután y Ciudad de Usulután
- 📌 **Ubicación exacta del Campus Regional UGB Usulután (`13.34212° N, -88.41797° O`)** con perímetro visual delimitado y zonas reales del campus:
  - 🏫 **Biblioteca UGB Usulután**
  - ☕ **Cafetería Universitaria UGB**
  - 💻 **Laboratorio de Cómputo UGB**
  - ⚽ **Cancha y Zona Deportiva UGB**
  - 🛡️ **Recepción y Caseta de Vigilancia UGB (Acceso Km. 113)**
  - 🎓 **Edificio de Aulas UGB**
  - 🏛️ **Parque Central Raúl Francisco Munguía (Centro de Usulután — `13.34382° N, -88.43823° O`)**
- 🎯 **GPS del dispositivo en vivo:** Ubica al usuario en el mapa y calcula automáticamente la distancia exacta en metros o kilómetros hacia cada objeto reportado.
- 🛰️ **Controles cartográficos completos:** Alternancia entre **Vista de Calles** y **Vista Satelital**, vuelo rápido entre el Campus UGB y el Centro de Usulután, filtros combinados y lista lateral sincronizada con cada pin.

---

### 🖥️ 2. Plataforma Web Modular Completa (8 Vistas Funcionales)
- 🏠 **Inicio (`/`):** Indicadores estadísticos en vivo, barra de búsqueda rápida, chips por categoría y reportes recientes.
- 🔍 **Búsqueda Multicriterio (`/pages/buscar/`):** Filtros combinables por palabra clave, categoría, ubicación y estado.
- 🗺️ **Mapa GPS (`/pages/mapa/`):** Exploración espacial interactiva de pertenencias en Usulután.
- ➕ **Reportar con GPS (`/pages/reportar/`):** Formulario con mapa selector (clic o arrastre de pin) y **alerta automática de posibles coincidencias** antes de publicar.
- 📁 **Mis Reportes (`/pages/mis-reportes/`):** Gestión personal con edición en modal nativo, contador de reclamos recibidos y eliminación con confirmación.
- 📋 **Mis Reclamaciones (`/pages/mis-reclamaciones/`):** Seguimiento del dictamen (*Pendiente*, *Aprobada*, *Rechazada*), visualización del **Acta de Entrega Oficial** y retiro de solicitudes pendientes.
- 🛡️ **Panel de Administración (`/pages/admin/`):** Dashboard con KPIs, filtro de solicitudes, aprobación/rechazo de evidencias, emisión formal de **Actas de Entrega** e historial auditable.
- 🗄️ **Centro CRUD Integral 3FN (`/pages/crud/`):**
  - **6 Formularios Básicos (CRUD + búsqueda en vivo + validación):** *Ubicaciones GPS*, *Categorías*, *Usuarios*, *Tipos de Usuario*, *Estados de Objeto* y *Estados de Reclamación*.
  - **3 Formularios Intermedios (CRUD + búsqueda en vivo + validación):** *Objetos (4 FKs)*, *Reclamaciones (3 FKs)* y *Actas de Entrega (1:1 con botón de impresión oficial)*.
  - **Exportación CSV** en tablas principales e **inspector en vivo de las 9 tablas 3FN + equivalencia C# / EF Core**.

---

### 🗄️ 3. Modelo Relacional en Tercera Forma Normal (3FN — 9 Tablas)
1. `tipos_usuario` — Catálogo de roles (Estudiante, Docente, Personal, Administrador).
2. `usuarios` — Comunidad universitaria con contraseñas encriptadas (`bcrypt`).
3. `categorias` — Clasificación normalizada de pertenencias.
4. `ubicaciones` — Espacios físicos georreferenciados (`latitud`, `longitud`).
5. `estados` — Ciclo de vida del objeto (`perdido`, `encontrado`, `recuperado`).
6. `estados_reclamacion` — Dictamen de validación (`pendiente`, `aprobada`, `rechazada`).
7. `objetos` — Entidad central con 4 llaves foráneas y coordenadas GPS precisas.
8. `reclamaciones` — Solicitudes *"Creo que es mío"* con justificación y evidencias.
9. `entregas` — Acta oficial 1:1 que cierra formalmente la devolución.

---

## 🔄 Equivalencia Técnica: Node.js + Sequelize ↔ C# ASP.NET Core + Entity Framework Core

Aunque esta implementación utiliza **Node.js + Express + TypeScript + Sequelize (SQLite)** para mantener el despliegue ligero y multiplataforma, toda su arquitectura por capas, POO y mapeo relacional 3FN sigue exactamente los mismos patrones de **C# / ASP.NET Core + Entity Framework Core**:

| Capa / Concepto | Implementación Actual (Node + Express + Sequelize) | Equivalente en C# + ASP.NET Core + EF Core |
| :--- | :--- | :--- |
| **Contexto de Base de Datos** | `backend/database/database.ts` (`new Sequelize(...)`) | `CampusFindDbContext : DbContext` (`UseSqlite` / `UseSqlServer`) |
| **Entidades y Herencia POO** | `backend/models/*.ts` (`extends EntidadBase`) | `Models/*.cs` con `DbSet<T>`, `[Key]`, `[Required]`, `[ForeignKey]` |
| **Relaciones 3FN y Cascadas** | `hasMany`, `belongsTo`, `hasOne` + `onDelete: 'RESTRICT'/'CASCADE'` | `OnModelCreating(ModelBuilder)` + `DeleteBehavior.Restrict` / `Cascade` |
| **Controladores REST** | `backend/controllers/*Controller.ts` + `backend/routes/*.ts` | `[ApiController] [Route("api/[controller]")] : ControllerBase` |
| **Autenticación y Roles** | `authMiddleware.ts` (`authenticateJWT`, `requireAdmin`) | `AddAuthentication(JwtBearerDefaults)` + `[Authorize(Roles = "administrador")]` |
| **Consultas y Búsquedas** | `Model.findAll({ where: { [Op.like] }, include: [...] })` | `_context.Objetos.Include(...).Where(o => EF.Functions.Like(...)).ToListAsync()` |
| **Validaciones de Modelo** | Reglas en `Usuario.ts` / controladores + HTTP `400` | `DataAnnotations` (`[StringLength]`, `[EmailAddress]`) + `ModelState.IsValid` |
| **Migración / Datos Semilla** | `backend/database/seed.ts` (`runSeed`) | `DbInitializer.Seed()` / `HasData()` + `Database.Migrate()` |

### Ejemplo de equivalencia directa del mapeo en EF Core (C#):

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

🌐 Abrir en el navegador: **`http://localhost:3000`**

### 👤 Cuentas de Prueba (Acceso Rápido 1-Clic en "Iniciar Sesión")
> Contraseña general para pruebas: **`password123`**

| Rol | Correo Institucional | Permisos Principales |
| :--- | :--- | :--- |
| 🛡️ **Administrador** | `admin@campusfind.edu` | Acceso total, Panel Admin, Actas de Entrega y Centro CRUD 3FN |
| 🎓 **Estudiante** | `estudiante@campusfind.edu` | Reportar, buscar, usar mapa GPS y enviar reclamaciones |
| 👨‍🏫 **Docente** | `docente@campusfind.edu` | Reportar hallazgos/extravíos en aulas y gestionar reportes |
| 👮 **Personal de Vigilancia** | `personal@campusfind.edu` | Registro y custodia de objetos encontrados en el campus |
