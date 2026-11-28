/**
 * @file        app.ts
 * @owner       IT + Cybersecurity Team
 * @description Express configuration setup registering security rules layers and REST routing namespaces.
 * @depends     backend/src/routes/index.ts, backend/src/middleware/errorHandler.ts
 * @todo        Register Helmet headers mappings and CORS parameters setup.
 */

import express, { Express, Request, Response, NextFunction } from 'express';
import crypto from 'crypto';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import dotenv from 'dotenv';

// Load environment variables
dotenv.config();

// Import route aggregators
import routes from './routes';
import { errorHandler } from './middleware/errorHandler';

// Initialize Express app
const app: Express = express();

// Trust first proxy when behind reverse proxy (e.g., Nginx, Render, Railway)
if (process.env.TRUST_PROXY === 'true' || process.env.NODE_ENV === 'production') {
  app.set('trust proxy', 1);
}

app.use((req: Request, res: Response, next: NextFunction) => {
  (req as any).id = crypto.randomUUID();
  res.setHeader('X-Request-Id', (req as any).id);
  next();
});

// Security Middleware
const isProd = process.env.NODE_ENV === 'production';

// Production: Strict CSP, HSTS, secure headers
// Development: Disabled CSP (debug-friendly), disabled HSTS (doesn't break localhost HTTP)
app.use(helmet({
  contentSecurityPolicy: isProd ? undefined : false,
  hsts: isProd ? { maxAge: 31536000, includeSubDomains: true, preload: true } : false,
}));

// CORS Configuration
app.use(cors({
  origin: process.env.CORS_ORIGIN || 'http://localhost:3000',
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

// Request Logging
app.use(morgan('combined'));

// Body Parsing Middleware (Restricted to 1mb globally to prevent memory exhaustion DoS)
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ limit: '1mb', extended: true }));

// Static Files (for uploads) — force download & prevent inline script/SVG execution
app.use('/uploads', express.static('uploads', {
  setHeaders: (res) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Content-Disposition', 'attachment');
  }
}));

// Health Check Endpoint
app.get('/health', (req: Request, res: Response) => {
  res.status(200).json({
    status: 'ok',
    service: 'Innovation Hub Backend',
    timestamp: new Date().toISOString()
  });
});

// API Routes
app.use('/api', routes);

// 404 Handler
app.use((req: Request, res: Response) => {
  res.status(404).json({
    error: 'Not Found',
    message: `Route ${req.method} ${req.path} does not exist`,
    timestamp: new Date().toISOString()
  });
});

// Global Error Handler
app.use(errorHandler);

export default app;
