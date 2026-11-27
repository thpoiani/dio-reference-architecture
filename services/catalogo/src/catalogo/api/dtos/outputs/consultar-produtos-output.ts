import { ProdutoDTO } from './produto-dto';

export class ConsultarProdutosOutput {
  private constructor(readonly produtos: ProdutoDTO[]) {}

  static create(produtos: ProdutoDTO[]): ConsultarProdutosOutput {
    return new ConsultarProdutosOutput(produtos);
  }
}
