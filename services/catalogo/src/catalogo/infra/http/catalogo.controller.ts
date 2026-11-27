import {
  BadRequestException,
  Body,
  ConflictException,
  Controller,
  Get,
  NotFoundException,
  Param,
  Patch,
  Post,
  Put,
} from '@nestjs/common';
import { ConsultarProdutoInput } from '../../api/dtos/inputs/consultar-produto-input';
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
  consultarProdutoResponseFrom,
  consultarProdutosResponseFrom,
  fatoProdutoResponseFrom,
  incluirProdutoInputFrom,
} from './mappers';

@Controller('produtos')
export class CatalogoController {
  constructor(
    private readonly consultarProdutosUseCase: ConsultarProdutos,
    private readonly consultarProdutoUseCase: ConsultarProduto,
    private readonly incluirProdutoUseCase: IncluirProduto,
    private readonly atualizarProdutoUseCase: AtualizarProduto,
    private readonly alterarRelacionamentoUseCase: AlterarRelacionamento,
  ) {}

  @Get()
  async listar(): Promise<ConsultarProdutosResponse> {
    const output = await this.consultarProdutosUseCase.execute();
    return consultarProdutosResponseFrom(output);
  }

  @Get(':id')
  async buscar(@Param('id') id: string): Promise<ConsultarProdutoResponse> {
    const output = await this.consultarProdutoUseCase.execute(ConsultarProdutoInput.create(id));
    if (!output) {
      throw new NotFoundException(`Produto ${id} não encontrado`);
    }
    return consultarProdutoResponseFrom(output);
  }

  @Post()
  async incluir(@Body() request: IncluirProdutoRequest): Promise<FatoProdutoResponse> {
    const output = await this.incluirProdutoUseCase.execute(incluirProdutoInputFrom(request));
    if (!output) {
      throw new ConflictException(`Produto ${request.id} já existe`);
    }
    return fatoProdutoResponseFrom(output);
  }

  @Patch(':id')
  async atualizar(
    @Param('id') id: string,
    @Body() request: AtualizarProdutoRequest,
  ): Promise<FatoProdutoResponse> {
    if (request.nome === undefined && request.disponivel === undefined) {
      throw new BadRequestException('Informe nome ou disponivel para atualizar o produto');
    }
    const output = await this.atualizarProdutoUseCase.execute(atualizarProdutoInputFrom(id, request));
    if (!output) {
      throw new NotFoundException(`Produto ${id} não encontrado`);
    }
    return fatoProdutoResponseFrom(output);
  }

  @Put(':id/relacionados/:relacionadoId')
  async alterarRelacionamento(
    @Param('id') id: string,
    @Param('relacionadoId') relacionadoId: string,
  ): Promise<FatoProdutoResponse> {
    const output = await this.alterarRelacionamentoUseCase.execute(
      alterarRelacionamentoInputFrom(id, relacionadoId),
    );
    if (!output) {
      throw new NotFoundException(`Produto ${id} ou ${relacionadoId} não encontrado`);
    }
    return fatoProdutoResponseFrom(output);
  }
}
