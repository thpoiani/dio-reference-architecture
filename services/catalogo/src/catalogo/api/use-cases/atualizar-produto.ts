import type { CatalogoRepository } from '../../domain/catalogo.repository';
import type { PublicadorEventos } from '../../domain/eventos';
import { AtualizarProdutoInput } from '../dtos/inputs/atualizar-produto-input';
import { FatoProdutoOutput } from '../dtos/outputs/fato-produto-output';
import { publicarFato } from './publicar-fato';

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
    return publicarFato(this.publicador, {
      fato: 'produto-atualizado',
      produtoId: input.id,
      ...(input.nome !== undefined ? { nome: input.nome } : {}),
      ...(input.disponivel !== undefined ? { disponivel: input.disponivel } : {}),
    });
  }
}
