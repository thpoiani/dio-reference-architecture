import { ProdutoRelacionadoResponse } from './produto-relacionado-response';
import { ProdutoResponse } from './produto-response';

export class ConsultarProdutoResponse {
  constructor(
    readonly produto: ProdutoResponse,
    readonly produtosRelacionados: ProdutoRelacionadoResponse[],
  ) {}
}
