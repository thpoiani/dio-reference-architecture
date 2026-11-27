import { Produto, ProdutoRelacionado } from './produto';

export interface CatalogoRepository {
  findProduto(id: string): Promise<Produto | null>;
  findProdutos(): Promise<Produto[]>;
  findRelacionados(id: string): Promise<ProdutoRelacionado[]>;
}

export const CATALOGO_REPOSITORY = Symbol('CATALOGO_REPOSITORY');
