export class AtualizarProdutoInput {
  private constructor(
    readonly id: string,
    readonly nome?: string,
    readonly disponivel?: boolean,
  ) {}

  static create(id: string, nome?: string, disponivel?: boolean): AtualizarProdutoInput {
    return new AtualizarProdutoInput(id, nome, disponivel);
  }
}
