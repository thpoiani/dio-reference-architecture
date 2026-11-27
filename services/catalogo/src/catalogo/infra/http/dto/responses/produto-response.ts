import { CategoriaResponse } from './categoria-response';

export class ProdutoResponse {
  constructor(
    readonly id: string,
    readonly nome: string,
    readonly disponivel: boolean,
    readonly categoria: CategoriaResponse | null,
  ) {}
}
