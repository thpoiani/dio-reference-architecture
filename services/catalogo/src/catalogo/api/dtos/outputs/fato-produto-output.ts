import { FatoProduto } from '../../../domain/eventos';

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
