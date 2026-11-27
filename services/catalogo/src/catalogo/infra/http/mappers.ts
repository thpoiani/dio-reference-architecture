import { AlterarRelacionamentoInput } from '../../api/dtos/inputs/alterar-relacionamento-input';
import { AtualizarProdutoInput } from '../../api/dtos/inputs/atualizar-produto-input';
import { CategoriaInput } from '../../api/dtos/inputs/categoria-input';
import { ConsultarProdutoInput } from '../../api/dtos/inputs/consultar-produto-input';
import { IncluirProdutoInput } from '../../api/dtos/inputs/incluir-produto-input';
import { ConsultarProdutoOutput } from '../../api/dtos/outputs/consultar-produto-output';
import { ConsultarProdutosOutput } from '../../api/dtos/outputs/consultar-produtos-output';
import { FatoProdutoOutput } from '../../api/dtos/outputs/fato-produto-output';
import { ProdutoDTO } from '../../api/dtos/outputs/produto-dto';
import { AtualizarProdutoRequest } from './dto/requests/atualizar-produto-request';
import { IncluirProdutoRequest } from './dto/requests/incluir-produto-request';
import { CategoriaResponse } from './dto/responses/categoria-response';
import { ConsultarProdutoResponse } from './dto/responses/consultar-produto-response';
import { ConsultarProdutosResponse } from './dto/responses/consultar-produtos-response';
import { FatoProdutoResponse } from './dto/responses/fato-produto-response';
import { ProdutoRelacionadoResponse } from './dto/responses/produto-relacionado-response';
import { ProdutoResponse } from './dto/responses/produto-response';

export function consultarProdutoInputFrom(id: string): ConsultarProdutoInput {
  return ConsultarProdutoInput.create(id);
}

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
