export class ValidarProdutoInput {
  private constructor(readonly produtoId: string) {}

  static create(produtoId: string): ValidarProdutoInput {
    return new ValidarProdutoInput(produtoId);
  }
}
