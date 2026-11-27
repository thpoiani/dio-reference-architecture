import { Inject, Injectable } from '@nestjs/common';
import { CATALOGO_REPOSITORY, CatalogoRepository } from './catalogo.repository';

export type SituacaoProduto = 'DISPONIVEL' | 'AUSENTE' | 'INDISPONIVEL';

@Injectable()
export class ValidacaoProduto {
  constructor(
    @Inject(CATALOGO_REPOSITORY) private readonly repository: CatalogoRepository,
  ) {}

  async validar(id: string): Promise<SituacaoProduto> {
    const produto = await this.repository.findProduto(id);
    if (!produto) {
      return 'AUSENTE';
    }
    return produto.disponivel ? 'DISPONIVEL' : 'INDISPONIVEL';
  }
}
