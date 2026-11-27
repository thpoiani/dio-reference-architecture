import { Produto, ProdutoRelacionado } from './produto';

export type DadosProduto = {
  id: string;
  nome: string;
  disponivel: boolean;
  categoria: { id: string; nome: string };
};

export type AtualizacaoProduto = {
  id: string;
  nome?: string;
  disponivel?: boolean;
};

export type RelacionamentoIds = {
  produtoId: string;
  relacionadoId: string;
};

export interface CatalogoRepository {
  findProduto(id: string): Promise<Produto | null>;
  findProdutos(): Promise<Produto[]>;
  findRelacionados(id: string): Promise<ProdutoRelacionado[]>;
  incluirProduto(dados: DadosProduto): Promise<boolean>;
  atualizarProduto(dados: AtualizacaoProduto): Promise<boolean>;
  alterarRelacionamento(ids: RelacionamentoIds): Promise<boolean>;
}

export const CATALOGO_REPOSITORY = Symbol('CATALOGO_REPOSITORY');
