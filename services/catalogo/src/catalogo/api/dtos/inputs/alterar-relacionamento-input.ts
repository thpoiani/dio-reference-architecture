export class AlterarRelacionamentoInput {
  private constructor(
    readonly produtoId: string,
    readonly relacionadoId: string,
  ) {}

  static create(produtoId: string, relacionadoId: string): AlterarRelacionamentoInput {
    return new AlterarRelacionamentoInput(produtoId, relacionadoId);
  }
}
