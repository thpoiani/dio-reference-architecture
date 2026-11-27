import {
  AlterarRelacionamentoInput,
  AtualizarProdutoInput,
  CategoriaInput,
  ConsultarProdutoOutput,
  ConsultarProdutosOutput,
  FatoProdutoOutput,
  IncluirProdutoInput,
  ProdutoDTO,
} from '../../api/dtos';
import {
  AtualizarProdutoRequest,
  CategoriaResponse,
  ConsultarProdutoResponse,
  ConsultarProdutosResponse,
  FatoProdutoResponse,
  IncluirProdutoRequest,
  ProdutoRelacionadoResponse,
  ProdutoResponse,
} from './dto';

export function incluirProdutoInputFrom(request: IncluirProdutoRequest): IncluirProdutoInput {
  return IncluirProdutoInput.create(
    request.id,
    request.nome,
    request.disponivel,
    CategoriaInput.create(request.categoria.id, request.categoria.nome),
  );
}

export function atualizarProdutoInputFrom(
  id: string,
  request: AtualizarProdutoRequest,
): AtualizarProdutoInput {
  return AtualizarProdutoInput.create(id, request.nome, request.disponivel);
}

export function alterarRelacionamentoInputFrom(
  produtoId: string,
  relacionadoId: string,
): AlterarRelacionamentoInput {
  return AlterarRelacionamentoInput.create(produtoId, relacionadoId);
}

export function produtoResponseFrom(produto: ProdutoDTO): ProdutoResponse {
  return new ProdutoResponse(
    produto.id,
    produto.nome,
    produto.disponivel,
    produto.categoria ? new CategoriaResponse(produto.categoria.id, produto.categoria.nome) : null,
  );
}

export function consultarProdutoResponseFrom(
  output: ConsultarProdutoOutput,
): ConsultarProdutoResponse {
  return new ConsultarProdutoResponse(
    produtoResponseFrom(output.produto),
    output.produtosRelacionados.map(
      (relacionado) => new ProdutoRelacionadoResponse(relacionado.id, relacionado.nome),
    ),
  );
}

export function consultarProdutosResponseFrom(
  output: ConsultarProdutosOutput,
): ConsultarProdutosResponse {
  return new ConsultarProdutosResponse(output.produtos.map((produto) => produtoResponseFrom(produto)));
}

export function fatoProdutoResponseFrom(output: FatoProdutoOutput): FatoProdutoResponse {
  return new FatoProdutoResponse(output.fato, output.produtoId, output.relacionadoId);
}
