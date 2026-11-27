import type { CatalogoRepository } from '../../domain/catalogo.repository';
import type { EventoProduto, PublicadorEventos } from '../../domain/eventos';
import { AlterarRelacionamentoInput } from '../dtos/inputs/alterar-relacionamento-input';
import { FatoProdutoOutput } from '../dtos/outputs/fato-produto-output';

export class AlterarRelacionamento {
  constructor(
    private readonly repository: CatalogoRepository,
    private readonly publicador: PublicadorEventos,
  ) {}

  async execute(input: AlterarRelacionamentoInput): Promise<FatoProdutoOutput | null> {
    const alterado = await this.repository.alterarRelacionamento(
      input.produtoId,
      input.relacionadoId,
    );
    if (!alterado) {
      return null;
    }
    const fato = 'relacionamento-alterado';
    const evento: EventoProduto = {
      fato,
      produtoId: input.produtoId,
      relacionadoId: input.relacionadoId,
      ocorridoEm: new Date().toISOString(),
    };
    await this.publicador.publicar(evento);
    return FatoProdutoOutput.create(fato, input.produtoId, input.relacionadoId);
  }
}
