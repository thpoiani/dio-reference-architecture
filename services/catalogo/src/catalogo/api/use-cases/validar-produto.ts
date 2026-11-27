import type { CatalogoRepository } from '../../domain/catalogo.repository';
import { situacaoProduto } from '../../domain/situacao-produto';
import { ValidarProdutoInput } from '../dtos/inputs/validar-produto-input';
import { ValidarProdutoOutput } from '../dtos/outputs/validar-produto-output';

export class ValidarProduto {
  constructor(private readonly repository: CatalogoRepository) {}

  async execute(input: ValidarProdutoInput): Promise<ValidarProdutoOutput> {
    const produto = await this.repository.findProduto(input.produtoId);
    return ValidarProdutoOutput.create(situacaoProduto(produto));
  }
}
