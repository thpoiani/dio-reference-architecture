import type { CatalogoRepository } from '../../domain/catalogo.repository';
import type { EventoProduto, PublicadorEventos } from '../../domain/eventos';
import { IncluirProdutoInput } from '../dtos/inputs/incluir-produto-input';
import { FatoProdutoOutput } from '../dtos/outputs/fato-produto-output';

export class IncluirProduto {
  constructor(
    private readonly repository: CatalogoRepository,
    private readonly publicador: PublicadorEventos,
  ) {}

  async execute(input: IncluirProdutoInput): Promise<FatoProdutoOutput | null> {
    const incluido = await this.repository.incluirProduto({
      id: input.id,
      nome: input.nome,
      disponivel: input.disponivel,
      categoria: { id: input.categoria.id, nome: input.categoria.nome },
    });
    if (!incluido) {
      return null;
    }
    const fato = 'produto-criado';
    const evento: EventoProduto = {
      fato,
      produtoId: input.id,
      categoriaId: input.categoria.id,
      nome: input.nome,
      disponivel: input.disponivel,
      ocorridoEm: new Date().toISOString(),
    };
    await this.publicador.publicar(evento);
    return FatoProdutoOutput.create(fato, input.id);
  }
}
