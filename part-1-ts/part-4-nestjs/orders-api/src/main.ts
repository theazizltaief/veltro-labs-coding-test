import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { AppModule } from './app.module';
import { AllExceptionsFilter } from './common/filters/http-exception.filter';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.useGlobalPipes(new ValidationPipe());
  app.useGlobalFilters(new AllExceptionsFilter());

  // description for the api : title, description, version
  const config = new DocumentBuilder()
    .setTitle('Orders API')
    .setDescription('A small orders/customers API built for the Veltro Labs coding test')
    .setVersion('1.0')
    .build();

  // build the documentation from existing decorators
  const document = SwaggerModule.createDocument(app, config);

  // serve the interactive docs page at /api
  SwaggerModule.setup('api', app, document);

  await app.listen(3000);
}
bootstrap();