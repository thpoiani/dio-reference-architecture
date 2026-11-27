import { Module } from '@nestjs/common';
import { AlterarRelacionamento } from '../api/use-cases/alterar-relacionamento';
import { AtualizarProduto } from '../api/use-cases/atualizar-produto';
import { ConsultarProduto } from '../api/use-cases/consultar-produto';
import { ConsultarProdutos } from '../api/use-cases/consultar-produtos';
import { IncluirProduto } from '../api/use-cases/incluir-produto';
import { ValidarProduto } from '../api/use-cases/validar-produto';
import { CATALOGO_REPOSITORY, CatalogoRepository } from '../domain/catalogo.repository';
import { PUBLICADOR_EVENTOS, PublicadorEventos } from '../domain/eventos';
import { KafkaPublicadorEventos } from './events/kafka/kafka-publicador-eventos';
import { ValidacaoGrpcService } from './grpc/validacao-grpc.service';
import { CatalogoController } from './http/catalogo.controller';
import { HealthController } from './http/health.controller';
import { Neo4jCatalogoRepository } from './repositories/neo4j/neo4j-catalogo.repository';

function comRepositorio<T>(criar: (repository: CatalogoRepository) => T) {
  return { useFactory: criar, inject: [CATALOGO_REPOSITORY] };
}

function comPublicador<T>(
  criar: (repository: CatalogoRepository, publicador: PublicadorEventos) => T,
) {
  return { useFactory: criar, inject: [CATALOGO_REPOSITORY, PUBLICADOR_EVENTOS] };
}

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
      ...comRepositorio((repository) => new ConsultarProdutos(repository)),
    },
    {
      provide: ConsultarProduto,
      ...comRepositorio((repository) => new ConsultarProduto(repository)),
    },
    {
      provide: ValidarProduto,
      ...comRepositorio((repository) => new ValidarProduto(repository)),
    },
    {
      provide: IncluirProduto,
      ...comPublicador((repository, publicador) => new IncluirProduto(repository, publicador)),
    },
    {
      provide: AtualizarProduto,
      ...comPublicador((repository, publicador) => new AtualizarProduto(repository, publicador)),
    },
    {
      provide: AlterarRelacionamento,
      ...comPublicador((repository, publicador) => new AlterarRelacionamento(repository, publicador)),
    },
    ValidacaoGrpcService,
  ],
})
export class CatalogoModule {}
