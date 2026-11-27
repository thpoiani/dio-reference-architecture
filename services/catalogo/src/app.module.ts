import { Module } from '@nestjs/common';
import { CatalogoModule } from './catalogo/catalogo.module';

@Module({
  imports: [CatalogoModule],
})
export class AppModule {}
