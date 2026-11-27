export class CategoriaDTO {
  private constructor(
    readonly id: string,
    readonly nome: string,
  ) {}

  static create(id: string, nome: string): CategoriaDTO {
    return new CategoriaDTO(id, nome);
  }
}
