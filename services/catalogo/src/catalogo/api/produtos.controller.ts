import { Controller, Get, Inject, NotFoundException, Param } from '@nestjs/common';
import {
  CATALOGO_REPOSITORY,
  CatalogoRepository,
} from '../domain/catalogo.repository';
import { Produto } from '../domain/produto';

@Controller('produtos')
export class ProdutosController {
  constructor(
    @Inject(CATALOGO_REPOSITORY) private readonly repository: CatalogoRepository,
  ) {}

  private toResponse(produto: Produto) {
    return {
      id: produto.id,
      nome: produto.nome,
      disponivel: produto.disponivel,
      categoria: produto.categoria
        ? { id: produto.categoria.id, nome: produto.categoria.nome }
        : null,
    };
  }

  @Get()
  async listar() {
    const produtos = await this.repository.findProdutos();
    return { produtos: produtos.map((produto) => this.toResponse(produto)) };
  }

  @Get(':id')
  async buscar(@Param('id') id: string) {
    const produto = await this.repository.findProduto(id);
    if (!produto) {
      throw new NotFoundException(`Produto ${id} não encontrado`);
    }
    const produtosRelacionados = await this.repository.findRelacionados(id);
    return {
      produto: this.toResponse(produto),
      produtosRelacionados,
    };
  }
}
