export class CategoriaInput {
  private constructor(
    readonly id: string,
    readonly nome: string,
  ) {}

  static create(id: string, nome: string): CategoriaInput {
    return new CategoriaInput(id, nome);
  }
}
