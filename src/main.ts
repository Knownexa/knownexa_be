import 'reflect-metadata';
import { Logger } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import type { Request, Response } from 'express';
import { configureApp } from './app.bootstrap.js';
import { AppModule } from './app.module.js';

let cachedExpressApp: ((req: Request, res: Response) => void) | null = null;
let initPromise: Promise<(req: Request, res: Response) => void> | null = null;

async function getServerlessHandler(): Promise<
  (req: Request, res: Response) => void
> {
  if (cachedExpressApp) return cachedExpressApp;
  if (!initPromise) {
    initPromise = (async () => {
      const app = await NestFactory.create(AppModule);
      configureApp(app);
      await app.init();
      const instance = app.getHttpAdapter().getInstance() as (
        req: Request,
        res: Response,
      ) => void;
      cachedExpressApp = instance;
      return instance;
    })();
  }
  return initPromise;
}

export default async function handler(req: Request, res: Response) {
  const expressHandler = await getServerlessHandler();
  return expressHandler(req, res);
}

async function bootstrap() {
  const logger = new Logger('Bootstrap');
  const app = await NestFactory.create(AppModule);
  app.enableShutdownHooks();

  const { port } = configureApp(app);

  await app.listen(port);
  logger.log(
    `Knownexa NestJS Backend running at http://localhost:${port}/api/v1`,
  );
  logger.log(
    `Knownexa Swagger UI available at http://localhost:${port}/api/docs`,
  );
}

if (process.env.VERCEL !== '1') {
  void bootstrap();
}
