import compression from 'compression';
import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import pinoHttp from 'pino-http';
import { apiRouter } from './routes/api';
import { gastPruefen } from './routes/gast';
import { healthRouter } from './routes/health';
import { config } from './config';
import { logger } from './logger';
import { errorHandler } from './middleware/error-handler';

export const createServer = () => {
  const app = express();
  app.set('trust proxy', 1);

  const corsOrigins = config.corsOrigins.includes('*') ? true : config.corsOrigins;

  app.use(
    pinoHttp({
      logger,
      customAttributeKeys: { reqId: 'requestId' },
      // Anmeldeschlüssel und Passwort-Prüfwerte nicht ins Protokoll schreiben (Datenschutz, 2026-11-23)
      redact: {
        paths: [
          'req.headers.authorization',
          'req.headers.cookie',
          'req.headers["x-glw-gate"]',
          'req.headers["x-forum-key"]',
          'res.headers["set-cookie"]',
        ],
        censor: '[entfernt]',
      },
    }),
  );
  app.use(helmet());
  app.use(
    cors({
      origin: corsOrigins,
      methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
      allowedHeaders: ['Content-Type', 'Authorization', 'x-glw-gate', 'x-forum-key', 'x-forum-name'],
      maxAge: 600,
    }),
  );
  app.use(compression());
  // /api/photos bringt einen eigenen JSON-Parser mit hoeherem Limit mit (Foto-Upload).
  const jsonParser = express.json({ limit: '1mb' });
  app.use((req, res, next) => (req.path.startsWith('/api/photos') || req.path === '/api/quizshow/bilder' ? next() : jsonParser(req, res, next)));
  app.use(express.urlencoded({ extended: false }));

  // Caddy fragt hier bei jedem /assets-Abruf eines Gastes nach (forward_auth) -- daher vor dem
  // globalen Rate-Limit, sonst liefe ein Gast beim Laden vieler Bilder in HTTP 429.
  app.get('/api/gast/pruefen', gastPruefen);

  app.use(
    rateLimit({
      windowMs: config.rateLimitWindowMs,
      limit: config.rateLimitMax,
      standardHeaders: true,
      legacyHeaders: false,
      // Quiz-Show: Bühne fragt zweimal pro Sekunde nach dem Stand, Bilder werden oft geladen
      skip: req => req.method === 'GET' && (req.path.startsWith('/api/quizshow/sitzung/') || req.path.startsWith('/api/quizshow/bilder/') || req.path.startsWith('/api/duelle/')),
    }),
  );

  app.use(healthRouter);
  app.use('/api', apiRouter);

  app.use((_req, res) => res.status(404).json({ error: 'Not found' }));
  app.use(errorHandler);

  return app;
};
