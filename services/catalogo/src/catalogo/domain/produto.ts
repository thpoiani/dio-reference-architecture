export class Categoria {
  constructor(
    readonly id: string,
    readonly nome: string,
  ) {}
}

export class Produto {
  constructor(
    readonly id: string,
    readonly nome: string,
    readonly disponivel: boolean,
    readonly categoria: Categoria | null,
  ) {}
}

export interface ProdutoRelacionado {
  readonly id: string;
  readonly nome: string;
}
