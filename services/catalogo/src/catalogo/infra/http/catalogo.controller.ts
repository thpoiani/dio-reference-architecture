import {
  BadRequestException,
  Body,
  ConflictException,
  Controller,
  Get,
  Logger,
  NotFoundException,
  Param,
  Patch,
  Post,
  Put,
} from '@nestjs/common';
import { withActiveSpan } from '../../../observability/telemetry';
import { AlterarRelacionamento } from '../../api/use-cases/alterar-relacionamento';
import { AtualizarProduto } from '../../api/use-cases/atualizar-produto';
import { ConsultarProduto } from '../../api/use-cases/consultar-produto';
import { ConsultarProdutos } from '../../api/use-cases/consultar-produtos';
import { IncluirProduto } from '../../api/use-cases/incluir-produto';
import { AtualizarProdutoRequest } from './dto/requests/atualizar-produto-request';
import { IncluirProdutoRequest } from './dto/requests/incluir-produto-request';
import { ConsultarProdutoResponse } from './dto/responses/consultar-produto-response';
import { ConsultarProdutosResponse } from './dto/responses/consultar-produtos-response';
import { FatoProdutoResponse } from './dto/responses/fato-produto-response';
import {
  alterarRelacionamentoInputFrom,
  atualizarProdutoInputFrom,
  consultarProdutoInputFrom,
  consultarProdutoResponseFrom,
  consultarProdutosResponseFrom,
  fatoProdutoResponseFrom,
  incluirProdutoInputFrom,
} from './mappers';

@Controller('produtos')
export class CatalogoController {
  private readonly logger = new Logger('CatalogoController');

  constructor(
    private readonly consultarProdutosUseCase: ConsultarProdutos,
    private readonly consultarProdutoUseCase: ConsultarProduto,
    private readonly incluirProdutoUseCase: IncluirProduto,
    private readonly atualizarProdutoUseCase: AtualizarProduto,
    private readonly alterarRelacionamentoUseCase: AlterarRelacionamento,
  ) {}

  @Get()
  async listar(): Promise<ConsultarProdutosResponse> {
    const output = await withActiveSpan(
      'catalogo.listar_produtos',
      { 'catalogo.operacao': 'listar_produtos' },
      async (span) => {
        const resultado = await this.consultarProdutosUseCase.execute();
        span.setAttribute('catalogo.produtos.quantidade', resultado.produtos.length);
        return resultado;
      },
    );
    this.logger.log('catalogo.produtos.listados', {
      event: 'catalogo.produtos.listados',
      quantidade: output.produtos.length,
    });
    return consultarProdutosResponseFrom(output);
  }

  @Get(':id')
  async buscar(@Param('id') id: string): Promise<ConsultarProdutoResponse> {
    const output = await withActiveSpan(
      'catalogo.consultar_produto',
      { 'catalogo.operacao': 'consultar_produto', 'produto.id': id },
      async (span) => {
        const resultado = await this.consultarProdutoUseCase.execute(
          consultarProdutoInputFrom(id),
        );
        if (!resultado) {
          this.logger.warn('catalogo.produto_nao_encontrado', {
            event: 'catalogo.produto_nao_encontrado',
            produto_id: id,
          });
          throw new NotFoundException(`Produto ${id} não encontrado`);
        }
        span.setAttribute('produto.disponivel', resultado.produto.disponivel);
        span.setAttribute(
          'catalogo.produtos_relacionados.quantidade',
          resultado.produtosRelacionados.length,
        );
        return resultado;
      },
    );
    this.logger.log('catalogo.produto_encontrado', {
      event: 'catalogo.produto_encontrado',
      produto_id: id,
      disponivel: output.produto.disponivel,
    });
    return consultarProdutoResponseFrom(output);
  }

  @Post()
  async incluir(@Body() request: IncluirProdutoRequest): Promise<FatoProdutoResponse> {
    const output = await withActiveSpan(
      'catalogo.incluir_produto',
      { 'catalogo.operacao': 'incluir_produto', 'produto.id': request.id },
      async (span) => {
        const resultado = await this.incluirProdutoUseCase.execute(
          incluirProdutoInputFrom(request),
        );
        if (!resultado) {
          this.logger.warn('catalogo.produto_ja_existe', {
            event: 'catalogo.produto_ja_existe',
            produto_id: request.id,
          });
          throw new ConflictException(`Produto ${request.id} já existe`);
        }
        span.setAttribute('produto.disponivel', request.disponivel);
        return resultado;
      },
    );
    this.logger.log('catalogo.produto_criado', {
      event: 'catalogo.produto_criado',
      produto_id: request.id,
      disponivel: request.disponivel,
    });
    return fatoProdutoResponseFrom(output);
  }

  @Patch(':id')
  async atualizar(
    @Param('id') id: string,
    @Body() request: AtualizarProdutoRequest,
  ): Promise<FatoProdutoResponse> {
    if (request.nome === undefined && request.disponivel === undefined) {
      this.logger.warn('catalogo.atualizacao_vazia', {
        event: 'catalogo.atualizacao_vazia',
        produto_id: id,
      });
      throw new BadRequestException('Informe nome ou disponivel para atualizar o produto');
    }
    const output = await withActiveSpan(
      'catalogo.atualizar_produto',
      { 'catalogo.operacao': 'atualizar_produto', 'produto.id': id },
      async (span) => {
        const resultado = await this.atualizarProdutoUseCase.execute(
          atualizarProdutoInputFrom(id, request),
        );
        if (!resultado) {
          this.logger.warn('catalogo.produto_nao_encontrado', {
            event: 'catalogo.produto_nao_encontrado',
            produto_id: id,
          });
          throw new NotFoundException(`Produto ${id} não encontrado`);
        }
        span.setAttribute('produto.disponivel', request.disponivel ?? false);
        return resultado;
      },
    );
    this.logger.log('catalogo.produto_atualizado', {
      event: 'catalogo.produto_atualizado',
      produto_id: id,
    });
    return fatoProdutoResponseFrom(output);
  }

  @Put(':id/relacionados/:relacionadoId')
  async alterarRelacionamento(
    @Param('id') id: string,
    @Param('relacionadoId') relacionadoId: string,
  ): Promise<FatoProdutoResponse> {
    const output = await withActiveSpan(
      'catalogo.alterar_relacionamento',
      {
        'catalogo.operacao': 'alterar_relacionamento',
        'produto.id': id,
        'produto.relacionado.id': relacionadoId,
      },
      async (span) => {
        const resultado = await this.alterarRelacionamentoUseCase.execute(
          alterarRelacionamentoInputFrom(id, relacionadoId),
        );
        if (!resultado) {
          this.logger.warn('catalogo.relacionamento_nao_encontrado', {
            event: 'catalogo.relacionamento_nao_encontrado',
            produto_id: id,
            relacionado_id: relacionadoId,
          });
          throw new NotFoundException(`Produto ${id} ou ${relacionadoId} não encontrado`);
        }
        span.setAttribute('produto.id', id);
        span.setAttribute('produto.relacionado.id', relacionadoId);
        return resultado;
      },
    );
    this.logger.log('catalogo.relacionamento_alterado', {
      event: 'catalogo.relacionamento_alterado',
      produto_id: id,
      relacionado_id: relacionadoId,
    });
    return fatoProdutoResponseFrom(output);
  }
}
