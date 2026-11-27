import { ProdutoDTO } from './produto-dto';
import { ProdutoRelacionadoDTO } from './produto-relacionado-dto';

export class ConsultarProdutoOutput {
  private constructor(
    readonly produto: ProdutoDTO,
    readonly produtosRelacionados: ProdutoRelacionadoDTO[],
  ) {}

  static create(
    produto: ProdutoDTO,
    produtosRelacionados: ProdutoRelacionadoDTO[],
  ): ConsultarProdutoOutput {
    return new ConsultarProdutoOutput(produto, produtosRelacionados);
  }
}
