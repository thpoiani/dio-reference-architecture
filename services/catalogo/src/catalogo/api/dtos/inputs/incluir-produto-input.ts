import { CategoriaInput } from './categoria-input';

export class IncluirProdutoInput {
  private constructor(
    readonly id: string,
    readonly nome: string,
    readonly disponivel: boolean,
    readonly categoria: CategoriaInput,
  ) {}

  static create(
    id: string,
    nome: string,
    disponivel: boolean,
    categoria: CategoriaInput,
  ): IncluirProdutoInput {
    return new IncluirProdutoInput(id, nome, disponivel, categoria);
  }
}
