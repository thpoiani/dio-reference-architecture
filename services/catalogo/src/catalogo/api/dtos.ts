import { FatoProduto } from '../domain/eventos';
import { SituacaoProduto } from '../domain/situacao-produto';

export class CategoriaInput {
  private constructor(
    readonly id: string,
    readonly nome: string,
  ) {}

  static create(id: string, nome: string): CategoriaInput {
    return new CategoriaInput(id, nome);
  }
}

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

export class AlterarRelacionamentoInput {
  private constructor(
    readonly produtoId: string,
    readonly relacionadoId: string,
  ) {}

  static create(produtoId: string, relacionadoId: string): AlterarRelacionamentoInput {
    return new AlterarRelacionamentoInput(produtoId, relacionadoId);
  }
}

export class ValidarProdutoInput {
  private constructor(readonly produtoId: string) {}

  static create(produtoId: string): ValidarProdutoInput {
    return new ValidarProdutoInput(produtoId);
  }
}

export class ConsultarProdutoInput {
  private constructor(readonly id: string) {}

  static create(id: string): ConsultarProdutoInput {
    return new ConsultarProdutoInput(id);
  }
}

export class CategoriaDTO {
  private constructor(
    readonly id: string,
    readonly nome: string,
  ) {}

  static create(id: string, nome: string): CategoriaDTO {
    return new CategoriaDTO(id, nome);
  }
}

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

export class ProdutoRelacionadoDTO {
  private constructor(
    readonly id: string,
    readonly nome: string,
  ) {}

  static create(id: string, nome: string): ProdutoRelacionadoDTO {
    return new ProdutoRelacionadoDTO(id, nome);
  }
}

export class ConsultarProdutoOutput {
  private constructor(
    readonly produto: ProdutoDTO,
    readonly produtosRelacionados: ProdutoRelacionadoDTO[],
  ) {}

  static create(
    produto: ProdutoDTO,
    produtosRelacionados: ProdutoRelacionadoDTO[],
  ): ConsultarProdutoOutput {
    return new ConsultarProdutoOutput(produto, produtosRelacionados);
  }
}

export class ConsultarProdutosOutput {
  private constructor(readonly produtos: ProdutoDTO[]) {}

  static create(produtos: ProdutoDTO[]): ConsultarProdutosOutput {
    return new ConsultarProdutosOutput(produtos);
  }
}

export class ValidarProdutoOutput {
  private constructor(readonly situacao: SituacaoProduto) {}

  static create(situacao: SituacaoProduto): ValidarProdutoOutput {
    return new ValidarProdutoOutput(situacao);
  }
}

export class FatoProdutoOutput {
  private constructor(
    readonly fato: FatoProduto,
    readonly produtoId: string,
    readonly relacionadoId?: string,
  ) {}

  static create(
    fato: FatoProduto,
    produtoId: string,
    relacionadoId?: string,
  ): FatoProdutoOutput {
    return new FatoProdutoOutput(fato, produtoId, relacionadoId);
  }
}
