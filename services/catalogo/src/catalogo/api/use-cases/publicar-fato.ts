import { DadosEventoProduto, PublicadorEventos, eventoProduto } from '../../domain/eventos';
import { FatoProdutoOutput } from '../dtos/outputs/fato-produto-output';

// Une as três mecânicas que acompanham toda mudança confirmada: registrar o
// instante, publicar o fato e devolver o output. A regra de cada caso de uso
// continua no caso de uso; aqui só vive o que é igual para os três.
export async function publicarFato(
  publicador: PublicadorEventos,
  dados: DadosEventoProduto,
): Promise<FatoProdutoOutput> {
  const evento = eventoProduto(dados);
  await publicador.publicar(evento);
  return FatoProdutoOutput.create(dados.fato, dados.produtoId, dados.relacionadoId);
}
