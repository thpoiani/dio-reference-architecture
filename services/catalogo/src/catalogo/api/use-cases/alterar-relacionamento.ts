import type { CatalogoRepository } from '../../domain/catalogo.repository';
import type { PublicadorEventos } from '../../domain/eventos';
import { AlterarRelacionamentoInput } from '../dtos/inputs/alterar-relacionamento-input';
import { FatoProdutoOutput } from '../dtos/outputs/fato-produto-output';
import { publicarFato } from './publicar-fato';

export class AlterarRelacionamento {
  constructor(
    private readonly repository: CatalogoRepository,
    private readonly publicador: PublicadorEventos,
  ) {}

  async execute(input: AlterarRelacionamentoInput): Promise<FatoProdutoOutput | null> {
    const ids = { produtoId: input.produtoId, relacionadoId: input.relacionadoId };
    const alterado = await this.repository.alterarRelacionamento(ids);
    if (!alterado) {
      return null;
    }
    return publicarFato(this.publicador, {
      fato: 'relacionamento-alterado',
      ...ids,
    });
  }
}
