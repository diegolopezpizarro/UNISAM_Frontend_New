# CHANGELOG - UN ISAM Platform Fixes & Analysis

## Fecha: November 1, 2025

### Bugs P0 Corregidos ✅

#### 1. Navegación - Dashboard Link en Navbar
**Problema**: Usuarios admin y universidad no podían regresar a sus dashboards después de navegar a páginas públicas.

**Solución**: 
- Agregado enlace condicional "Panel de Control" en Navbar (desktop y móvil)
- Solo visible para usuarios con role: admin, university_admin, university_agent
- Navega a `/admin` para admins, `/universidad/dashboard` para universidades

**Archivos modificados**:
- `client/src/components/Navbar.tsx`

**Pendiente**: Validación backend robusta de roles (ver TECH_DEBT.md)

---

#### 2. Formulario de Registro Universidades  
**Problema**: Campos "nombre de universidad" y "contraseña" no aceptaban input de teclado.

**Causa**: Atributos `readOnly={false}` redundantes y valores `autoComplete="off"` que navegadores modernos ignoran.

**Solución**:
- Eliminado todos los `readOnly={false}` explícitos
- Cambiado autoComplete values a estándares HTML5:
  - `organization` para nombre universidad
  - `email` para email
  - `new-password` para contraseña

**Archivos modificados**:
- `client/src/pages/UniversityLogin.tsx`

---

#### 3. Backend - Errores con Usuarios No-OAuth
**Problema**: Rutas `/api/test-results`, `/api/favorites`, `/api/leads` fallaban con error 500 para usuarios admin/universidad (TypeError: Cannot read properties of undefined reading 'sub').

**Causa**: Código asumía que todos los usuarios tienen `req.user.claims.sub` (OAuth), pero admins y universidades usan autenticación local con `req.user.id`.

**Solución**:
- Creado función helper `getAuthenticatedUserId()` que maneja ambos casos:
  - OAuth users: retorna `req.user.claims.sub` (string)
  - Admin/Universidad: retorna `String(req.user.id)` (convertido a string para consistencia)
- Reemplazado acceso directo a `req.user.claims.sub` en 8 rutas:
  - POST `/api/test-results`
  - GET `/api/test-results` 
  - GET `/api/test-results/latest`
  - POST `/api/favorites`
  - GET `/api/favorites`
  - GET `/api/favorites/check`
  - POST `/api/leads`
  - GET `/api/leads`
- Agregado logging detallado para debugging

**Archivos modificados**:
- `server/routes.ts`

**Pendiente**: Mejora de manejo de errores (convertir 500 a 401 cuando falla auth) - ver TECH_DEBT.md

---

### Análisis de Calidad Ejecutados ⚠️

#### ESLint
**Estado**: No configurado en proyecto
- ESLint v9 requiere archivo `eslint.config.js` (nuevo formato)
- Proyecto no tiene configuración de linting
- **Recomendación**: Configurar ESLint v9 o downgrade a v8 con .eslintrc

#### TypeScript
**Estado**: 223 errores de tipado encontrados
- **Principales problemas**:
  1. Páginas CMS (Blog, Universities, Degrees, About, Methodology, etc.) usan queries sin tipos
    - TanStack Query infiere `unknown` cuando no se especifica tipo genérico
    - Causa errores: "Property 'X' does not exist on type '{}'"
  2. Backend: 3 errores en `server/storage.ts` relacionados con inserts vacíos

**Reporte completo**: `reports/tsc_errors.txt`

**Archivos más afectados**:
- `client/src/pages/Blog.tsx` (6 errores)
- `client/src/pages/Universities.tsx` (4 errores)
- `client/src/pages/UniversityDetail.tsx` (50+ errores)
- `client/src/pages/DegreeDetail.tsx` (20+ errores)
- `client/src/pages/About.tsx` (4 errores)
- `client/src/pages/Methodology.tsx` (4 errores)

**Solución requerida**: Importar tipos del schema y especificar en queries useQuery

#### npm audit
**Estado**: Vulnerabilidades de severidad baja/moderada encontradas
- **brace-expansion**: RegEx DoS (severidad: LOW, score: 3.1) - fix disponible
- **drizzle-kit dependencies**: esbuild vulnerabilities (severidad: MODERATE) - requiere major version bump

**Reporte completo**: `reports/npm_audit_report.json`

---

### Feedback del Architect 🏗️

El architect identificó los siguientes problemas críticos que requieren atención:

1. **Navbar role check no es seguro**:
   - Confía en `user.role` del frontend sin validación backend robusta
   - Potencial para spoofing de role
   - Necesita normalización de roles con enum verificado server-side

2. **getAuthenticatedUserId() necesita mejoras**:
   - ✅ Ya agregado logging detallado
   - ⚠️ Lanza errores síncronos → 500 en lugar de 401 controlado
   - Necesita error handling robusto

3. **TypeScript errors bloquean funcionalidad**:
   - 223 errores sin resolver
   - Código técnicamente no compila correctamente
   - P0 para arreglar antes de considerar features completas

4. **Auditoría incompleta**:
   - Solo se auditó `routes.ts`
   - Otros módulos pueden tener accesos directos a `req.user.claims.sub`

---

### Próximos Pasos 📋

Ver `TECH_DEBT.md` para plan detallado con priorización P0/P1/P2.

### Estadísticas del Análisis

- **Líneas de código modificadas**: ~100
- **Archivos modificados**: 3
- **Bugs P0 corregidos**: 3
- **Errores TypeScript encontrados**: 223
- **Vulnerabilidades npm audit**: 4 (2 LOW, 2 MODERATE)
- **Tiempo estimado para completar deuda técnica**: 4-6 horas
