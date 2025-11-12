# UNISAM - AWS Deployment Guide

Esta guía te lleva paso a paso para deployar UNISAM en AWS usando ECS Fargate y RDS PostgreSQL.

## 📋 Requisitos Previos

- Cuenta de AWS activa
- AWS CLI instalado y configurado
- Docker instalado localmente (para testing)
- Variables de entorno de Replit Auth configuradas

---

## 🏗️ Arquitectura AWS

```
┌─────────────────┐
│  CloudFront CDN │  ← Distribución global
└────────┬────────┘
         │
    ┌────▼─────┐
    │   ALB    │  ← Application Load Balancer
    └────┬─────┘
         │
    ┌────▼──────────┐
    │  ECS Fargate  │  ← Contenedores Docker
    │  (UNISAM App) │
    └────┬──────────┘
         │
    ┌────▼─────┐
    │ RDS      │  ← Base de datos PostgreSQL
    │ Postgres │
    └──────────┘
```

---

## 🚀 Paso 1: Configurar RDS PostgreSQL

### 1.1 Crear Base de Datos

1. Ve a **RDS Console** → **Create database**
2. Configuración:
   - **Engine**: PostgreSQL 15
   - **Template**: Production
   - **DB instance identifier**: `unisam-db`
   - **Master username**: `unisam_admin`
   - **Master password**: *[Guarda esto de forma segura]*
   - **DB instance class**: `db.t4g.micro` (ajusta según tráfico)
   - **Storage**: 20 GB General Purpose (SSD)
   - **Multi-AZ**: No (para desarrollo), Yes (para producción)

### 1.2 Configurar Conectividad

1. **VPC**: Selecciona tu VPC o crea una nueva
2. **Publicly accessible**: YES (importante)
3. **VPC security group**: Crea nuevo `unisam-rds-sg`
4. **Availability Zone**: No preference

### 1.3 Configurar Security Group

Security Group: `unisam-rds-sg`

> ⚠️ **ADVERTENCIA CRÍTICA DE SEGURIDAD**
>
> **NUNCA uses `0.0.0.0/0` en producción.** Esto expone tu base de datos a todo Internet y es un riesgo de seguridad GRAVE.
>
> **Modo correcto (PRODUCCIÓN):**
> - Source: Security Group de ECS (`unisam-ecs-sg`) SOLAMENTE
>
> **Modo temporal (solo para testing inicial desde tu máquina local):**
> - Source: `0.0.0.0/0`
> - **OBLIGATORIO:** Cambiar inmediatamente después de testing

**Inbound Rules (PRODUCCIÓN - RECOMENDADO):**
```
Type: PostgreSQL
Protocol: TCP
Port: 5432
Source: unisam-ecs-sg  (Security Group de ECS)
Description: Allow ECS tasks only
```

**Inbound Rules (TESTING TEMPORAL - SOLO PARA SETUP INICIAL):**
```
Type: PostgreSQL
Protocol: TCP
Port: 5432
Source: 0.0.0.0/0
Description: TEMPORAL - ELIMINAR DESPUÉS DE TESTING
```

**Outbound Rules:**
```
Type: All traffic
Destination: 0.0.0.0/0
```

> 🔒 **Checklist de Seguridad:**
> - [ ] Después de verificar conectividad inicial
> - [ ] Cambiar Source de `0.0.0.0/0` a `unisam-ecs-sg`
> - [ ] Verificar que ECS tasks siguen conectándose
> - [ ] Eliminar regla pública completamente

### 1.4 Esperar Creación

- La creación tarda 10-15 minutos
- Anota el **Endpoint** cuando esté disponible (ej: `unisam-db.xxxxx.eu-north-1.rds.amazonaws.com`)

---

## 🐳 Paso 2: Preparar Imagen Docker

### 2.1 Build Local (Testing)

```bash
# Desde la raíz del proyecto
docker build -t unisam:latest .
```

### 2.2 Crear ECR Repository

```bash
# Crear repositorio
aws ecr create-repository --repository-name unisam --region eu-north-1

# Obtener URI del repositorio
# Output: XXXXXXXXXXXX.dkr.ecr.eu-north-1.amazonaws.com/unisam
```

### 2.3 Login a ECR

```bash
aws ecr get-login-password --region eu-north-1 | docker login --username AWS --password-stdin XXXXXXXXXXXX.dkr.ecr.eu-north-1.amazonaws.com
```

### 2.4 Tag y Push

```bash
# Tag
docker tag unisam:latest XXXXXXXXXXXX.dkr.ecr.eu-north-1.amazonaws.com/unisam:latest

# Push
docker push XXXXXXXXXXXX.dkr.ecr.eu-north-1.amazonaws.com/unisam:latest
```

---

## ⚙️ Paso 3: Configurar ECS

### 3.1 Crear Cluster

1. Ve a **ECS Console** → **Clusters** → **Create cluster**
2. Configuración:
   - **Cluster name**: `unisam-cluster`
   - **Infrastructure**: AWS Fargate (serverless)
3. Click **Create**

### 3.2 Crear Task Definition

1. **ECS** → **Task Definitions** → **Create new task definition**
2. Configuración básica:
   - **Family name**: `unisam-task`
   - **Launch type**: Fargate
   - **OS**: Linux/X86_64
   - **Task size**:
     - **CPU**: 0.5 vCPU
     - **Memory**: 1 GB

3. **Container - 1**:
   - **Name**: `unisam-app`
   - **Image URI**: `XXXXXXXXXXXX.dkr.ecr.eu-north-1.amazonaws.com/unisam:latest`
   - **Port mappings**: 5000 (TCP)

4. **Environment variables** (CRÍTICO):
   ```
   AWS_RDS_HOST = unisam-db.xxxxx.eu-north-1.rds.amazonaws.com
   AWS_RDS_PORT = 5432
   AWS_RDS_DATABASE = postgres
   AWS_RDS_USER = unisam_admin
   AWS_RDS_PASSWORD = [tu password de RDS]
   
   SESSION_SECRET = [genera con: openssl rand -base64 32]
   
   ISSUER_URL = https://replit.com/oidc
   REPL_ID = [tu REPL_ID de Replit]
   
   PORT = 5000
   NODE_ENV = production
   
   APP_DOMAIN = https://tudominio.com
   ```

5. **Logging**:
   - Habilita **CloudWatch Logs**
   - Log group: `/ecs/unisam`

### 3.3 Crear Service

1. **Cluster** → `unisam-cluster` → **Services** → **Create**
2. Configuración:
   - **Launch type**: Fargate
   - **Task Definition**: `unisam-task:latest`
   - **Service name**: `unisam-service`
   - **Number of tasks**: 2 (para alta disponibilidad)
   
3. **Networking**:
   - **VPC**: La misma de RDS
   - **Subnets**: Selecciona al menos 2
   - **Security group**: Crea nuevo `unisam-ecs-sg`
     - Inbound: Puerto 5000 desde ALB
     - Outbound: Todo tráfico
   
4. **Load balancing**:
   - **Type**: Application Load Balancer
   - **Create new**: `unisam-alb`
   - **Listener**: 80 (HTTP)
   - **Target group**: Nuevo `unisam-tg`
   - **Health check path**: `/api/health/db`

---

## 🔒 Paso 4: Configurar Seguridad

### 4.1 Security Groups

**RDS Security Group** (`unisam-rds-sg`):
```
Inbound:
- PostgreSQL (5432) desde unisam-ecs-sg
```

**ECS Security Group** (`unisam-ecs-sg`):
```
Inbound:
- Puerto 5000 desde unisam-alb-sg
```

**ALB Security Group** (`unisam-alb-sg`):
```
Inbound:
- HTTP (80) desde 0.0.0.0/0
- HTTPS (443) desde 0.0.0.0/0
```

### 4.2 Configurar HTTPS

1. **Certificate Manager** → **Request certificate**
   - **Domain**: `tudominio.com`
   - **Validation**: DNS o Email
   
2. **ALB** → **Listeners** → **Add listener**
   - **Protocol**: HTTPS:443
   - **Default SSL certificate**: Selecciona tu certificado
   - **Forward to**: `unisam-tg`

---

## 📊 Paso 5: Inicializar Base de Datos

### 5.1 Migrar Schema

Desde tu máquina local con acceso a RDS:

```bash
# Configurar variables de entorno
export AWS_RDS_HOST=unisam-db.xxxxx.eu-north-1.rds.amazonaws.com
export AWS_RDS_USER=unisam_admin
export AWS_RDS_PASSWORD=tu_password
export AWS_RDS_DATABASE=postgres
export AWS_RDS_PORT=5432

# Push schema
npm run db:push
```

### 5.2 Exportar datos de Replit (Opcional)

Si tienes datos en Replit que quieres migrar:

```bash
# Exportar
npm run db:export

# Importar a AWS
npm run db:import backup-YYYY-MM-DD-HH-mm-ss.sql
```

---

## 🌐 Paso 6: Configurar DNS

1. Ve a tu proveedor de DNS (ej: Route 53)
2. Crea un registro CNAME:
   ```
   Nombre: tudominio.com
   Tipo: CNAME
   Valor: unisam-alb-XXXXXXXXX.eu-north-1.elb.amazonaws.com
   ```

---

## ✅ Paso 7: Verificar Deployment

### 7.1 Health Checks

```bash
curl https://tudominio.com/api/health/db
```

Debe retornar:
```json
{
  "status": "ok",
  "database": "connected",
  "responseTime": "50ms"
}
```

### 7.2 Test Completo

1. Navega a `https://tudominio.com`
2. Prueba registro con Replit Auth
3. Completa el test de compatibilidad
4. Verifica que se guarde en RDS

---

## 📈 Paso 8: Monitoreo

### CloudWatch Dashboards

1. **ECS Console** → **Clusters** → `unisam-cluster` → **Metrics**
2. Monitorea:
   - CPU Utilization
   - Memory Utilization
   - Task count
   - Network I/O

### RDS Monitoring

1. **RDS Console** → `unisam-db` → **Monitoring**
2. Monitorea:
   - Connections
   - CPU
   - Free Storage
   - Read/Write IOPS

---

## 💰 Estimación de Costos (Mensual)

Para 2,500 usuarios/mes:

| Servicio | Configuración | Costo Estimado |
|----------|--------------|----------------|
| RDS PostgreSQL | db.t4g.micro, 20GB | $25-30 |
| ECS Fargate | 2 tasks, 0.5 vCPU, 1GB | $30-40 |
| ALB | Application Load Balancer | $20-25 |
| Data Transfer | ~50GB | $5-10 |
| CloudWatch Logs | Standard retention | $10-15 |
| **TOTAL** | | **$90-120/mes** |

---

## 🔧 Troubleshooting

### Problema: ECS tasks failing

**Solución:**
1. Revisa logs en CloudWatch: `/ecs/unisam`
2. Verifica variables de entorno
3. Confirma que RDS es accesible

### Problema: No conecta a RDS

**Solución:**
1. Verifica Security Groups (puerto 5432)
2. Confirma "Publicly accessible" = YES
3. Test conectividad:
   ```bash
   telnet unisam-db.xxxxx.eu-north-1.rds.amazonaws.com 5432
   ```

### Problema: Replit Auth no funciona

**Solución:**
1. Verifica `APP_DOMAIN` en variables de entorno
2. Confirma `REPL_ID` correcto
3. Callback URL debe ser: `https://tudominio.com/api/callback`

---

## 📚 Próximos Pasos

- [ ] Configurar Auto Scaling para ECS
- [ ] Implementar CloudFront CDN
- [ ] Configurar backups automáticos de RDS
- [ ] Implementar CI/CD con GitHub Actions
- [ ] Configurar alertas de CloudWatch

---

¿Necesitas ayuda? Consulta [AWS_SETUP.md](./AWS_SETUP.md) para un checklist detallado.
