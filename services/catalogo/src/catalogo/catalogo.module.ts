import { Module } from '@nestjs/common';
import { HealthController } from './api/health.controller';
import { ProdutosController } from './api/produtos.controller';
import { ValidacaoGrpcService } from './api/validacao-grpc.service';
import { CATALOGO_REPOSITORY } from './domain/catalogo.repository';
import { ValidacaoProduto } from './domain/validacao-produto';
import { Neo4jCatalogoRepository } from './infra/neo4j-catalogo.repository';

@Module({
  controllers: [ProdutosController, HealthController],
  providers: [
    Neo4jCatalogoRepository,
    { provide: CATALOGO_REPOSITORY, useExisting: Neo4jCatalogoRepository },
    ValidacaoProduto,
    ValidacaoGrpcService,
  ],
})
export class CatalogoModule {}
