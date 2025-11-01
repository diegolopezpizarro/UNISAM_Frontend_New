# Deuda Técnica - UNISAM Platform

## Resumen Ejecutivo

Este documento prioriza la deuda técnica identificada durante el análisis de calidad y las correcciones de bugs P0 del 1 de noviembre de 2025.

**Estado Actual**:
- ✅ 3 bugs P0 corregidos (navegación, formulario, backend OAuth-safe)
- ⚠️ 223 errores TypeScript sin resolver
- ⚠️ Problemas de seguridad en validación de roles
- ⚠️ 4 vulnerabilidades npm (2 LOW, 2 MODERATE)

**Tiempo Estimado Total**: 6-8 horas de desarrollo

---

## P0 - Crítico (Debe arreglarse inmediatamente)

### 1. Arreglar Errores de TypeScript (223 errores)
**Impacto**: El código no compila correctamente, features bloqueadas
**Esfuerzo**: 3-4 horas
**Archivos afectados**: 
- `client/src/pages/Blog.tsx`
- `client/src/pages/Universities.tsx`
- `client/src/pages/Degrees.tsx`
- `client/src/pages/UniversityDetail.tsx`
- `client/src/pages/DegreeDetail.tsx`
- `client/src/pages/About.tsx`
- `client/src/pages/Methodology.tsx`
- `client/src/pages/BlogPost.tsx`
- `server/storage.ts`

**Solución**:
```typescript
// ANTES (mal tipado)
const { data: posts = [] } = useQuery({
  queryKey: ['/api/blog-posts'],
});

// DESPUÉS (bien tipado)
import type { BlogPost } from "@shared/schema";

const { data: posts = [] } = useQuery<BlogPost[]>({
  queryKey: ['/api/blog-posts'],
});
```

**Pasos**:
1. Importar tipos del schema: `BlogPost`, `UniversityProfile`, `Degree`, `ContentPage`
2. Especificar tipos genéricos en todas las queries: `useQuery<TipoEsperado[]>`
3. Eliminar casts `any` y `as unknown`
4. Ejecutar `npx tsc --noEmit` para validar
5. Arreglar errores en `server/storage.ts` (3 inserts vacíos)

**Próximos archivos por prioridad**:
1. Blog.tsx, BlogPost.tsx (6+4 = 10 errores)
2. Universities.tsx (4 errores)  
3. UniversityDetail.tsx (50+ errores - más complejo)
4. DegreeDetail.tsx (20+ errores)
5. About.tsx, Methodology.tsx (4+4 = 8 errores cada uno)

---

### 2. Mejorar Seguridad de Validación de Roles
**Impacto**: Potencial spoofing de roles de usuario
**Esfuerzo**: 2 horas

**Problemas Identificados**:
1. Navbar confía en `user.role` del frontend sin validación robusta backend
2. No hay enum canónico de roles en el código
3. Backend devuelve `role` directamente sin normalización

**Solución**:
```typescript
// shared/schema.ts - Agregar enum de roles
export const UserRole = {
  STUDENT: 'student',
  UNIVERSITY_ADMIN: 'university_admin',
  UNIVERSITY_AGENT: 'university_agent',
  ADMIN: 'admin',
} as const;

export type UserRoleType = typeof UserRole[keyof typeof UserRole];

// server/routes.ts - Normalizar role en /api/auth/user
app.get("/api/auth/user", isAuthenticated, (req: any, res: Response) => {
  const user = req.user;
  
  // Normalizar y validar role
  const role = user.role || UserRole.STUDENT;
  if (!Object.values(UserRole).includes(role)) {
    return res.status(403).json({ message: "Invalid user role" });
  }
  
  // Resto de la lógica...
});

// client/src/hooks/useAuth.ts - Tipar correctamente
export interface AuthUser {
  id: string;
  email: string | null;
  role: UserRoleType;
  // ... otros campos
}

export function useAuth() {
  const { data: user, isLoading } = useQuery<AuthUser>({
    queryKey: ["/api/auth/user"],
    retry: false,
  });
  
  return { user, isLoading, isAuthenticated: !!user };
}
```

**Pasos**:
1. Crear enum `UserRole` en `shared/schema.ts`
2. Actualizar tipo `User` en schema para usar enum
3. Modificar `/api/auth/user` para normalizar y validar role
4. Tipar correctamente `useAuth` hook
5. Actualizar Navbar para usar tipos estrictos

---

### 3. Manejo Robusto de Errores en getAuthenticatedUserId
**Impacto**: Errores de autenticación causan 500 en lugar de 401
**Esfuerzo**: 1 hora

**Problema Actual**:
```typescript
const getAuthenticatedUserId = (req: any): string => {
  // ...
  throw new Error("Unauthorized: Unable to determine user ID"); // Causa 500
};
```

**Solución Opción A - Error Handler Middleware**:
```typescript
// server/index.ts - Agregar después de todas las rutas
app.use((err: Error, req: Request, res: Response, next: NextFunction) => {
  if (err.message.startsWith("Unauthorized")) {
    return res.status(401).json({ message: err.message });
  }
  
  console.error("Unhandled error:", err);
  res.status(500).json({ message: "Internal server error" });
});
```

**Solución Opción B - Wrapper Helper**:
```typescript
// server/routes.ts
const getUserIdSafely = (req: any, res: Response): string | null => {
  try {
    return getAuthenticatedUserId(req);
  } catch (error) {
    console.error("Failed to get user ID:", error);
    res.status(401).json({ message: "Unauthorized" });
    return null;
  }
};

// En cada ruta:
app.get("/api/test-results", isAuthenticated, async (req: any, res: Response) => {
  const userId = getUserIdSafely(req, res);
  if (!userId) return; // Response ya enviado por getUserIdSafely
  
  // Continuar con lógica...
});
```

**Recomendación**: Implementar **Opción A** (middleware) por ser más elegante y DRY.

---

## P1 - Alta Prioridad (Próxima sprint)

### 4. Configurar ESLint
**Impacto**: Sin linting consistente, calidad de código puede degradarse
**Esfuerzo**: 1 hora

**Pasos**:
```bash
# Opción 1: Usar ESLint v9 (recomendado)
npm install --save-dev eslint @typescript-eslint/parser @typescript-eslint/eslint-plugin

# Crear eslint.config.js
import tseslint from '@typescript-eslint/eslint-plugin';
import tsparser from '@typescript-eslint/parser';

export default [
  {
    files: ['**/*.ts', '**/*.tsx'],
    languageOptions: {
      parser: tsparser,
      parserOptions: {
        project: './tsconfig.json',
      },
    },
    plugins: {
      '@typescript-eslint': tseslint,
    },
    rules: {
      '@typescript-eslint/no-explicit-any': 'warn',
      '@typescript-eslint/no-unused-vars': 'warn',
      // ... más reglas
    },
  },
];

# Ejecutar
npx eslint . --ext .ts,.tsx
```

---

### 5. Arreglar Vulnerabilidades npm (baja/moderada severidad)
**Impacto**: Riesgo de seguridad bajo, buenas prácticas
**Esfuerzo**: 30 minutos

**Vulnerabilidades Identificadas**:
1. **brace-expansion** (LOW - CVSS 3.1): RegEx DoS
   - Fix disponible: `npm audit fix`
   
2. **drizzle-kit dependencies** (MODERATE): esbuild vulnerabilities
   - Fix disponible pero requiere major version bump
   - Comando: `npm audit fix --force` (evaluar breaking changes)

**Recomendación**:
```bash
# Aplicar fixes seguros (no breaking)
npm audit fix

# Revisar manualmente drizzle-kit upgrade
npm outdated drizzle-kit
# Leer CHANGELOG antes de actualizar
npm install drizzle-kit@latest
```

---

### 6. Auditoría Completa de req.user.claims.sub
**Impacto**: Posibles errores 500 no detectados
**Esfuerzo**: 30 minutos

**Acción**:
```bash
# Buscar en todo el proyecto server/
grep -r "req\.user\.claims" server/

# Revisar cada archivo encontrado
# Reemplazar con getAuthenticatedUserId() donde aplique
```

**Archivos a revisar**:
- `server/middleware/` (si existe)
- `server/storage.ts`
- `server/replitAuth.ts`
- Cualquier otro archivo en `server/`

---

## P2 - Mejoras (Futuro)

### 7. Implementar Tests E2E
**Esfuerzo**: 3-4 horas

**Casos de prueba sugeridos**:
1. **Admin Flow**: Login → Crear universidad → Publicar → Verificar en frontend
2. **Universidad Flow**: Registrar → Login → Ver dashboard → Gestionar leads
3. **Estudiante Flow**: Hacer test → Ver resultados → Guardar favoritos → Mensajería
4. **Navegación**: Admin/Universidad navega a página pública → Vuelve al dashboard

---

### 8. Mejorar Logging y Observabilidad
**Esfuerzo**: 2 horas

**Sugerencias**:
- Agregar structured logging (winston, pino)
- Log niveles: error, warn, info, debug
- Agregar request IDs para tracing
- Log de métricas (tiempos de respuesta, errores por ruta)

---

### 9. Documentación de APIs
**Esfuerzo**: 2-3 horas

**Acciones**:
- Documentar endpoints en Swagger/OpenAPI
- Agregar JSDoc comments en funciones backend
- Crear archivo API.md con ejemplos de uso

---

### 10. Performance Optimization
**Esfuerzo**: 2-3 horas

**Sugerencias**:
- Implementar caching en queries frecuentes
- Optimizar queries DB (índices, joins)
- Code splitting en frontend (React.lazy)
- Lighthouse audit completo

---

## Estimaciones de Tiempo

| Prioridad | Tarea | Esfuerzo | Dependencias |
|-----------|-------|----------|--------------|
| **P0** | Arreglar TypeScript errors | 3-4h | Ninguna |
| **P0** | Seguridad validación roles | 2h | TypeScript errors |
| **P0** | Error handling getAuthenticatedUserId | 1h | Ninguna |
| **P1** | Configurar ESLint | 1h | Ninguna |
| **P1** | Arreglar vulnerabilidades npm | 0.5h | Ninguna |
| **P1** | Auditoría completa req.user | 0.5h | Ninguna |
| **P2** | Tests E2E | 3-4h | P0 completado |
| **P2** | Logging | 2h | Ninguna |
| **P2** | Documentación APIs | 2-3h | Ninguna |
| **P2** | Performance | 2-3h | P0 completado |

**Total P0**: 6-7 horas  
**Total P1**: 2 horas  
**Total P2**: 9-13 horas  
**GRAND TOTAL**: 17-22 horas

---

## Plan de Ejecución Recomendado

### Sprint 1 (P0 - Semana 1)
**Día 1-2**: Arreglar errores TypeScript (3-4h)
**Día 3**: Seguridad validación roles (2h)
**Día 4**: Error handling + Testing (2h)

### Sprint 2 (P1 - Semana 2)
**Día 1**: ESLint + npm audit (1.5h)
**Día 2**: Auditoría req.user + Testing (1h)

### Sprint 3 (P2 - Opcional, según prioridades de negocio)
**Semana 3**: Tests E2E, Logging, Docs, Performance

---

## Notas Finales

- **No bloquea producción**: Los bugs P0 están corregidos, app funcional
- **TypeScript errors críticos**: Aunque app funciona en runtime, IDE muestra errores y features CMS pueden tener bugs sutiles
- **Priorizar P0**: Completar antes de agregar nuevas features
- **Testing manual**: Verificar cada fix con pruebas manuales hasta implementar E2E

**Contacto para dudas**: Ver CHANGELOG.md para detalles de implementación.
