import type {
  AtualizacaoProduto,
  CatalogoRepository,
  DadosProduto,
  RelacionamentoIds,
} from '../../domain/catalogo.repository';
import type { EventoProduto, PublicadorEventos } from '../../domain/eventos';

// Apoio aos testes de caso de uso: registra o que chegou à porta e devolve o
// resultado combinado, sem depender de Neo4j, Kafka ou NestJS.
export function repositorioComInclusao(
  resultado: boolean,
  escritas: DadosProduto[],
): CatalogoRepository {
  return {
    async incluirProduto(dados: DadosProduto): Promise<boolean> {
      escritas.push(dados);
      return resultado;
    },
  } as unknown as CatalogoRepository;
}

export function repositorioComAtualizacao(
  resultado: boolean,
  escritas: AtualizacaoProduto[],
): CatalogoRepository {
  return {
    async atualizarProduto(dados: AtualizacaoProduto): Promise<boolean> {
      escritas.push(dados);
      return resultado;
    },
  } as unknown as CatalogoRepository;
}

export function repositorioComRelacionamento(
  resultado: boolean,
  chamadas: RelacionamentoIds[],
): CatalogoRepository {
  return {
    async alterarRelacionamento(ids: RelacionamentoIds): Promise<boolean> {
      chamadas.push(ids);
      return resultado;
    },
  } as unknown as CatalogoRepository;
}

export function publicadorCom(eventos: EventoProduto[]): PublicadorEventos {
  return {
    async publicar(evento: EventoProduto): Promise<void> {
      eventos.push(evento);
    },
  };
}
