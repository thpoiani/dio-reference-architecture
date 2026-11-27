import { Module } from '@nestjs/common';
import { AlterarRelacionamento } from '../api/use-cases/alterar-relacionamento';
import { AtualizarProduto } from '../api/use-cases/atualizar-produto';
import { ConsultarProduto } from '../api/use-cases/consultar-produto';
import { ConsultarProdutos } from '../api/use-cases/consultar-produtos';
import { IncluirProduto } from '../api/use-cases/incluir-produto';
import { ValidarProduto } from '../api/use-cases/validar-produto';
import { CATALOGO_REPOSITORY, CatalogoRepository } from '../domain/catalogo.repository';
import { PUBLICADOR_EVENTOS, PublicadorEventos } from '../domain/eventos';
import { ValidacaoGrpcService } from './grpc/validacao-grpc.service';
import { CatalogoController } from './http/catalogo.controller';
import { HealthController } from './http/health.controller';
import { KafkaPublicadorEventos } from './events/kafka/kafka-publicador-eventos';
import { Neo4jCatalogoRepository } from './repositories/neo4j/neo4j-catalogo.repository';

// Único ponto que conhece concreções e casos de uso juntos: as camadas `api` e
// `domain` recebem apenas interfaces, sem decorator ou tipo de framework.
@Module({
  controllers: [CatalogoController, HealthController],
  providers: [
    { provide: Neo4jCatalogoRepository, useFactory: () => new Neo4jCatalogoRepository() },
    { provide: CATALOGO_REPOSITORY, useExisting: Neo4jCatalogoRepository },
    { provide: KafkaPublicadorEventos, useFactory: () => new KafkaPublicadorEventos() },
    { provide: PUBLICADOR_EVENTOS, useExisting: KafkaPublicadorEventos },
    {
      provide: ConsultarProdutos,
      useFactory: (repository: CatalogoRepository) => new ConsultarProdutos(repository),
      inject: [CATALOGO_REPOSITORY],
    },
    {
      provide: ConsultarProduto,
      useFactory: (repository: CatalogoRepository) => new ConsultarProduto(repository),
      inject: [CATALOGO_REPOSITORY],
    },
    {
      provide: ValidarProduto,
      useFactory: (repository: CatalogoRepository) => new ValidarProduto(repository),
      inject: [CATALOGO_REPOSITORY],
    },
    {
      provide: IncluirProduto,
      useFactory: (repository: CatalogoRepository, publicador: PublicadorEventos) =>
        new IncluirProduto(repository, publicador),
      inject: [CATALOGO_REPOSITORY, PUBLICADOR_EVENTOS],
    },
    {
      provide: AtualizarProduto,
      useFactory: (repository: CatalogoRepository, publicador: PublicadorEventos) =>
        new AtualizarProduto(repository, publicador),
      inject: [CATALOGO_REPOSITORY, PUBLICADOR_EVENTOS],
    },
    {
      provide: AlterarRelacionamento,
      useFactory: (repository: CatalogoRepository, publicador: PublicadorEventos) =>
        new AlterarRelacionamento(repository, publicador),
      inject: [CATALOGO_REPOSITORY, PUBLICADOR_EVENTOS],
    },
    ValidacaoGrpcService,
  ],
})
export class CatalogoModule {}
