import { SituacaoProduto } from '../../../domain/situacao-produto';

export class ValidarProdutoOutput {
  private constructor(readonly situacao: SituacaoProduto) {}

  static create(situacao: SituacaoProduto): ValidarProdutoOutput {
    return new ValidarProdutoOutput(situacao);
  }
}
