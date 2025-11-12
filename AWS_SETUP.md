# AWS Setup Checklist

Checklist rápido para deployment de UNISAM en AWS.

## ☑️ Pre-Deployment

- [ ] Cuenta AWS activa
- [ ] AWS CLI instalado: `aws --version`
- [ ] Docker instalado: `docker --version`
- [ ] Dominio registrado (opcional pero recomendado)

---

## 1️⃣ RDS PostgreSQL

- [ ] **Crear instancia RDS**
  - Engine: PostgreSQL 15
  - Instance: `unisam-db`
  - Class: `db.t4g.micro`
  - Storage: 20 GB
  - Username: `unisam_admin`
  - Password: *[Guardar en lugar seguro]*

- [ ] **Configurar conectividad**
  - ✅ Publicly accessible: **YES**
  - ✅ VPC: Seleccionada
  - ✅ Security Group: `unisam-rds-sg`

- [ ] **Security Group RDS** (`unisam-rds-sg`)
  - ✅ Inbound: PostgreSQL (5432) desde `0.0.0.0/0` (temporal)
  - ✅ Outbound: All traffic

- [ ] **Anotar Endpoint**
  - Formato: `unisam-db.xxxxx.region.rds.amazonaws.com`
  - Region: `eu-north-1` (ejemplo)

---

## 2️⃣ ECR - Container Registry

- [ ] **Crear repositorio**
  ```bash
  aws ecr create-repository --repository-name unisam --region eu-north-1
  ```

- [ ] **Anotar URI**
  - Formato: `XXXXXXXXXXXX.dkr.ecr.eu-north-1.amazonaws.com/unisam`

- [ ] **Login a ECR**
  ```bash
  aws ecr get-login-password --region eu-north-1 | docker login --username AWS --password-stdin XXXXXXXXXXXX.dkr.ecr.eu-north-1.amazonaws.com
  ```

- [ ] **Build y Push imagen**
  ```bash
  docker build -t unisam:latest .
  docker tag unisam:latest XXXXXXXXXXXX.dkr.ecr.eu-north-1.amazonaws.com/unisam:latest
  docker push XXXXXXXXXXXX.dkr.ecr.eu-north-1.amazonaws.com/unisam:latest
  ```

---

## 3️⃣ ECS - Container Orchestration

### Cluster

- [ ] **Crear cluster**
  - Name: `unisam-cluster`
  - Infrastructure: AWS Fargate

### Task Definition

- [ ] **Crear task definition**
  - Family: `unisam-task`
  - Launch type: Fargate
  - CPU: 0.5 vCPU
  - Memory: 1 GB

- [ ] **Container configuration**
  - Name: `unisam-app`
  - Image: `[Tu ECR URI]/unisam:latest`
  - Port: 5000

- [ ] **Variables de entorno** (CRÍTICO)
  ```
  AWS_RDS_HOST=unisam-db.xxxxx.eu-north-1.rds.amazonaws.com
  AWS_RDS_PORT=5432
  AWS_RDS_DATABASE=postgres
  AWS_RDS_USER=unisam_admin
  AWS_RDS_PASSWORD=[password]
  
  SESSION_SECRET=[openssl rand -base64 32]
  
  ISSUER_URL=https://replit.com/oidc
  REPL_ID=[tu REPL_ID]
  
  PORT=5000
  NODE_ENV=production
  APP_DOMAIN=https://tudominio.com
  ```

- [ ] **CloudWatch Logs**
  - ✅ Habilitado
  - Log group: `/ecs/unisam`

### Service

- [ ] **Crear service**
  - Name: `unisam-service`
  - Task definition: `unisam-task:latest`
  - Desired tasks: 2

- [ ] **Networking**
  - VPC: Misma de RDS
  - Subnets: Al menos 2
  - Security Group: `unisam-ecs-sg`

- [ ] **Load Balancer**
  - Type: Application Load Balancer
  - Name: `unisam-alb`
  - Target group: `unisam-tg`
  - Health check: `/api/health/db`

---

## 4️⃣ Security Groups

### RDS SG (`unisam-rds-sg`)

- [ ] **Inbound**
  - PostgreSQL (5432) desde `unisam-ecs-sg`

### ECS SG (`unisam-ecs-sg`)

- [ ] **Inbound**
  - Port 5000 desde `unisam-alb-sg`

- [ ] **Outbound**
  - All traffic

### ALB SG (`unisam-alb-sg`)

- [ ] **Inbound**
  - HTTP (80) desde `0.0.0.0/0`
  - HTTPS (443) desde `0.0.0.0/0`

- [ ] **Outbound**
  - All traffic

---

## 5️⃣ Database Initialization

- [ ] **Configurar variables locales**
  ```bash
  export AWS_RDS_HOST=unisam-db.xxxxx.eu-north-1.rds.amazonaws.com
  export AWS_RDS_USER=unisam_admin
  export AWS_RDS_PASSWORD=[password]
  export AWS_RDS_DATABASE=postgres
  export AWS_RDS_PORT=5432
  ```

- [ ] **Push schema**
  ```bash
  npm run db:push
  ```

- [ ] **Migrar datos (opcional)**
  ```bash
  # Exportar desde Replit
  npm run db:export
  
  # Importar a AWS
  npm run db:import backup-YYYY-MM-DD.sql
  ```

---

## 6️⃣ DNS & HTTPS

- [ ] **Certificate Manager**
  - Request certificate para tu dominio
  - Validar ownership (DNS o Email)

- [ ] **ALB HTTPS Listener**
  - Protocol: HTTPS:443
  - Certificate: Seleccionar
  - Forward to: `unisam-tg`

- [ ] **Configurar DNS**
  - Type: CNAME
  - Name: `tudominio.com`
  - Value: `unisam-alb-XXXXXXXXX.region.elb.amazonaws.com`

---

## 7️⃣ Verificación

- [ ] **Health check**
  ```bash
  curl https://tudominio.com/api/health/db
  ```
  Esperado: `{"status":"ok","database":"connected"}`

- [ ] **Test aplicación**
  - [ ] Página home carga
  - [ ] Login con Replit Auth funciona
  - [ ] Test de compatibilidad funciona
  - [ ] Datos se guardan en RDS

- [ ] **CloudWatch**
  - [ ] Logs de ECS visibles
  - [ ] No hay errores críticos

---

## 8️⃣ Post-Deployment

- [ ] **Actualizar RDS Security Group**
  - Cambiar `0.0.0.0/0` → `unisam-ecs-sg` solo

- [ ] **Configurar backups RDS**
  - Automated backups: Enabled
  - Retention: 7 días mínimo

- [ ] **Configurar Auto Scaling**
  - Min tasks: 2
  - Max tasks: 10
  - Target CPU: 70%

- [ ] **CloudWatch Alarms**
  - CPU > 80%
  - Memory > 80%
  - RDS connections > 80%

---

## 🎯 Comandos Rápidos

### Ver logs ECS
```bash
aws logs tail /ecs/unisam --follow --region eu-north-1
```

### Forzar nuevo deployment
```bash
aws ecs update-service --cluster unisam-cluster --service unisam-service --force-new-deployment --region eu-north-1
```

### Conectar a RDS
```bash
psql -h unisam-db.xxxxx.eu-north-1.rds.amazonaws.com -U unisam_admin -d postgres
```

---

## 📋 Checklist Final

- [ ] RDS accesible desde ECS
- [ ] ECS tasks running (2/2)
- [ ] ALB health checks passing
- [ ] HTTPS funcionando
- [ ] Replit Auth configurado
- [ ] Datos guardándose en RDS
- [ ] CloudWatch logging activo
- [ ] Backups configurados
- [ ] Security Groups optimizados

---

## 💰 Costo Estimado

**~$90-120/mes** para 2,500 usuarios

Ver [DEPLOYMENT.md](./DEPLOYMENT.md) para detalles completos.
