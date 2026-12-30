import { INestApplication, VersioningType } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import express, { type Express, type RequestHandler } from 'express';
import * as helmetNamespace from 'helmet';
import type { HelmetOptions } from 'helmet';
import { HttpExceptionFilter } from './common/filters/http-exception.filter.js';

const helmet = (
  typeof helmetNamespace === 'function'
    ? helmetNamespace
    : (
        helmetNamespace as unknown as {
          default: (options?: Readonly<HelmetOptions>) => RequestHandler;
        }
      ).default
) as (options?: Readonly<HelmetOptions>) => RequestHandler;

export function configureApp(app: INestApplication): { port: number } {
  const configService = app.get(ConfigService);
  const port = configService.get<number>('PORT', 4100);
  const nodeEnv = configService.get<string>('NODE_ENV', 'development');
  const corsOrigin = configService.get<string>(
    'CORS_ORIGIN',
    nodeEnv === 'production'
      ? 'https://knownexa.com,https://www.knownexa.com'
      : 'http://localhost:5173,http://localhost:5174,http://localhost:3000,https://knownexa.com,https://www.knownexa.com',
  );
  const enableSwagger =
    configService.get<string>('ENABLE_SWAGGER') === 'true' ||
    nodeEnv !== 'production';

  const httpAdapter = app.getHttpAdapter();
  const expressInstance = httpAdapter.getInstance() as Express | undefined;
  if (
    expressInstance &&
    typeof expressInstance.set === 'function' &&
    (process.env.VERCEL === '1' ||
      configService.get<string>('TRUST_PROXY') === 'true')
  ) {
    expressInstance.set('trust proxy', 1);
  }
  if (expressInstance && typeof expressInstance.disable === 'function') {
    expressInstance.disable('x-powered-by');
  }
  if (expressInstance && typeof expressInstance.get === 'function') {
    expressInstance.get('/', (_req, res) => {
      res.status(200).json({
        status: 'ok',
        service: 'knownexa_be',
        health: '/api/v1/health',
      });
    });
    expressInstance.get('/favicon.ico', (_req, res) => {
      res.status(204).end();
    });
  }

  app.use(
    helmet({
      contentSecurityPolicy: enableSwagger ? false : undefined,
    }),
  );
  app.use(express.json({ limit: '8mb' }));
  app.use(express.urlencoded({ extended: true, limit: '8mb' }));

  const allowedOrigins = [
    ...corsOrigin
      .split(',')
      .map((origin) => origin.trim())
      .filter(Boolean),
    'https://knownexa.com',
    'https://www.knownexa.com',
  ];

  app.enableCors({
    origin(
      origin: string | undefined,
      callback: (err: Error | null, allow?: boolean) => void,
    ) {
      if (!origin) {
        callback(null, true);
        return;
      }
      if (allowedOrigins.includes(origin)) {
        callback(null, true);
        return;
      }
      if (
        nodeEnv !== 'production' &&
        /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/i.test(origin)
      ) {
        callback(null, true);
        return;
      }
      callback(new Error(`Origin ${origin} not allowed by CORS`));
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  });

  app.setGlobalPrefix('api');
  app.enableVersioning({
    type: VersioningType.URI,
    defaultVersion: '1',
  });

  app.useGlobalFilters(new HttpExceptionFilter());

  if (enableSwagger) {
    const swaggerConfig = new DocumentBuilder()
      .setTitle('Knownexa Backend API')
      .setDescription(
        'REST API for Knownexa Management Private Limited — public website bootstrap, lead capture, job applications, and JWT-protected Admin CMS console.',
      )
      .setVersion('1.0.0')
      .addBearerAuth()
      .build();
    const document = SwaggerModule.createDocument(app, swaggerConfig);
    SwaggerModule.setup('api/docs', app, document, {
      jsonDocumentUrl: 'api/docs.json',
    });
  }

  return { port };
}
