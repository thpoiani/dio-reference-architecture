import type { CatalogoRepository } from '../../domain/catalogo.repository';
import {
  CategoriaDTO,
  ConsultarProdutoInput,
  ConsultarProdutoOutput,
  ProdutoDTO,
  ProdutoRelacionadoDTO,
} from '../dtos';

export class ConsultarProduto {
  constructor(private readonly repository: CatalogoRepository) {}

  async execute(input: ConsultarProdutoInput): Promise<ConsultarProdutoOutput | null> {
    const produto = await this.repository.findProduto(input.id);
    if (!produto) {
      return null;
    }
    const relacionados = await this.repository.findRelacionados(input.id);
    return ConsultarProdutoOutput.create(
      ProdutoDTO.create(
        produto.id,
        produto.nome,
        produto.disponivel,
        produto.categoria
          ? CategoriaDTO.create(produto.categoria.id, produto.categoria.nome)
          : null,
      ),
      relacionados.map((relacionado) =>
        ProdutoRelacionadoDTO.create(relacionado.id, relacionado.nome),
      ),
    );
  }
}
