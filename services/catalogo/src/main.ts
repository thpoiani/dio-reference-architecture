import 'reflect-metadata';
import { Logger, ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { TraceConsoleLogger } from './observability/trace-console-logger';

async function bootstrap(): Promise<void> {
  Logger.overrideLogger(
    new TraceConsoleLogger({ json: true, flattenParams: true }),
  );
  const app = await NestFactory.create(AppModule);
  app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));
  app.enableShutdownHooks();
  const port = Number(process.env.PORT ?? 3000);
  await app.listen(port, '0.0.0.0');
  new Logger('Bootstrap').log(`catálogo ouvindo na porta ${port}`);
}

void bootstrap();
