import { ProdutoResponse } from './produto-response';

export class ConsultarProdutosResponse {
  constructor(readonly produtos: ProdutoResponse[]) {}
}
