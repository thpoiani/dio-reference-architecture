export class ProdutoRelacionadoDTO {
  private constructor(
    readonly id: string,
    readonly nome: string,
  ) {}

  static create(id: string, nome: string): ProdutoRelacionadoDTO {
    return new ProdutoRelacionadoDTO(id, nome);
  }
}
