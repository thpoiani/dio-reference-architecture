import type { Produto } from './produto';

export type SituacaoProduto = 'DISPONIVEL' | 'AUSENTE' | 'INDISPONIVEL';

export function situacaoProduto(produto: Produto | null): SituacaoProduto {
  if (!produto) {
    return 'AUSENTE';
  }
  return produto.disponivel ? 'DISPONIVEL' : 'INDISPONIVEL';
}
