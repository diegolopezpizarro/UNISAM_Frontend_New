# ============================================
# Multi-stage Dockerfile for UNISAM
# Optimized for AWS ECS Fargate deployment
# ============================================

# --------------------------------------------
# Stage 1: Build Frontend
# --------------------------------------------
FROM node:20-alpine AS frontend-builder

WORKDIR /app

# Copy package files
COPY package*.json ./

# Install dependencies
RUN npm ci --only=production && \
    npm ci --only=development

# Copy source code
COPY . .

# Build frontend with Vite
ENV NODE_ENV=production
RUN npm run build

# --------------------------------------------
# Stage 2: Build Backend
# --------------------------------------------
FROM node:20-alpine AS backend-builder

WORKDIR /app

# Copy package files
COPY package*.json ./

# Install dependencies
RUN npm ci --only=production

# Copy necessary source files
COPY tsconfig.json ./
COPY server ./server
COPY shared ./shared

# TypeScript compilation is handled at runtime with tsx
# No need to compile here

# --------------------------------------------
# Stage 3: Production Runtime
# --------------------------------------------
FROM node:20-alpine

WORKDIR /app

# Install production dependencies only
COPY package*.json ./
RUN npm ci --only=production && \
    npm cache clean --force

# Copy built frontend from frontend-builder
COPY --from=frontend-builder /app/dist ./dist

# Copy backend source (tsx will handle TypeScript at runtime)
COPY server ./server
COPY shared ./shared
COPY tsconfig.json ./

# Create non-root user for security
RUN addgroup -g 1001 -S nodejs && \
    adduser -S nodejs -u 1001

# Change ownership
RUN chown -R nodejs:nodejs /app

# Switch to non-root user
USER nodejs

# Expose port (AWS ECS will map this)
EXPOSE 5000

# Health check
HEALTHCHECK --interval=30s --timeout=10s --start-period=40s --retries=3 \
  CMD node -e "require('http').get('http://localhost:5000/api/health/db', (r) => {process.exit(r.statusCode === 200 ? 0 : 1)})"

# Start server in production mode
ENV NODE_ENV=production
CMD ["npm", "run", "start"]
