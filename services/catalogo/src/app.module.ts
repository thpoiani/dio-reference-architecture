import { Module } from '@nestjs/common';
import { CatalogoModule } from './catalogo/infra/catalogo.module';

@Module({
  imports: [CatalogoModule],
})
export class AppModule {}
