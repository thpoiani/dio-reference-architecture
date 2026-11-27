import { FatoProduto } from '../../../../domain/eventos';

export class FatoProdutoResponse {
  constructor(
    readonly fato: FatoProduto,
    readonly produtoId: string,
    readonly relacionadoId?: string,
  ) {}
}
