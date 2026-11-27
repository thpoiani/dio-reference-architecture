import type { CatalogoRepository } from '../../domain/catalogo.repository';
import type { EventoProduto, PublicadorEventos } from '../../domain/eventos';
import { AtualizarProdutoInput } from '../dtos/inputs/atualizar-produto-input';
import { FatoProdutoOutput } from '../dtos/outputs/fato-produto-output';

export class AtualizarProduto {
  constructor(
    private readonly repository: CatalogoRepository,
    private readonly publicador: PublicadorEventos,
  ) {}

  async execute(input: AtualizarProdutoInput): Promise<FatoProdutoOutput | null> {
    const atualizado = await this.repository.atualizarProduto({
      id: input.id,
      nome: input.nome,
      disponivel: input.disponivel,
    });
    if (!atualizado) {
      return null;
    }
    const fato = 'produto-atualizado';
    const evento: EventoProduto = {
      fato,
      produtoId: input.id,
      ...(input.nome !== undefined ? { nome: input.nome } : {}),
      ...(input.disponivel !== undefined ? { disponivel: input.disponivel } : {}),
      ocorridoEm: new Date().toISOString(),
    };
    await this.publicador.publicar(evento);
    return FatoProdutoOutput.create(fato, input.id);
  }
}
