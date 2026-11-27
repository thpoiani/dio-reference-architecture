import { CategoriaDTO } from './categoria-dto';

export class ProdutoDTO {
  private constructor(
    readonly id: string,
    readonly nome: string,
    readonly disponivel: boolean,
    readonly categoria: CategoriaDTO | null,
  ) {}

  static create(
    id: string,
    nome: string,
    disponivel: boolean,
    categoria: CategoriaDTO | null,
  ): ProdutoDTO {
    return new ProdutoDTO(id, nome, disponivel, categoria);
  }
}
