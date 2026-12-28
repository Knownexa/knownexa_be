import 'reflect-metadata';
import { Logger } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { configureApp } from './app.bootstrap.js';
import { AppModule } from './app.module.js';
async function bootstrap() {
    const logger = new Logger('Bootstrap');
    const app = await NestFactory.create(AppModule);
    app.enableShutdownHooks();
    const { port } = configureApp(app);
    await app.listen(port);
    logger.log(`Knownexa NestJS Backend running at http://localhost:${port}/api/v1`);
    logger.log(`Knownexa Swagger UI available at http://localhost:${port}/api/docs`);
}
await bootstrap();
//# sourceMappingURL=main.js.map