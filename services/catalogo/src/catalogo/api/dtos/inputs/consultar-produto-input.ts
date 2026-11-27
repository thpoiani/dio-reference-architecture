export class ConsultarProdutoInput {
  private constructor(readonly id: string) {}

  static create(id: string): ConsultarProdutoInput {
    return new ConsultarProdutoInput(id);
  }
}
