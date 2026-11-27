import type { CatalogoRepository } from '../../domain/catalogo.repository';
import { CategoriaDTO, ConsultarProdutosOutput, ProdutoDTO } from '../dtos';

export class ConsultarProdutos {
  constructor(private readonly repository: CatalogoRepository) {}

  async execute(): Promise<ConsultarProdutosOutput> {
    const produtos = await this.repository.findProdutos();
    return ConsultarProdutosOutput.create(
      produtos.map((produto) =>
        ProdutoDTO.create(
          produto.id,
          produto.nome,
          produto.disponivel,
          produto.categoria
            ? CategoriaDTO.create(produto.categoria.id, produto.categoria.nome)
            : null,
        ),
      ),
    );
  }
}
