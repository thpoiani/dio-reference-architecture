import { Type } from 'class-transformer';
import {
  IsBoolean,
  IsDefined,
  IsNotEmpty,
  IsOptional,
  IsString,
  ValidateNested,
} from 'class-validator';
import { FatoProduto } from '../../domain/eventos';

export class CategoriaRequest {
  @IsString()
  @IsNotEmpty()
  id!: string;

  @IsString()
  @IsNotEmpty()
  nome!: string;
}

export class IncluirProdutoRequest {
  @IsString()
  @IsNotEmpty()
  id!: string;

  @IsString()
  @IsNotEmpty()
  nome!: string;

  @IsBoolean()
  disponivel!: boolean;

  @IsDefined()
  @ValidateNested()
  @Type(() => CategoriaRequest)
  categoria!: CategoriaRequest;
}

export class AtualizarProdutoRequest {
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  nome?: string;

  @IsOptional()
  @IsBoolean()
  disponivel?: boolean;
}

export class CategoriaResponse {
  constructor(
    readonly id: string,
    readonly nome: string,
  ) {}
}

export class ProdutoResponse {
  constructor(
    readonly id: string,
    readonly nome: string,
    readonly disponivel: boolean,
    readonly categoria: CategoriaResponse | null,
  ) {}
}

export class ProdutoRelacionadoResponse {
  constructor(
    readonly id: string,
    readonly nome: string,
  ) {}
}

export class ConsultarProdutoResponse {
  constructor(
    readonly produto: ProdutoResponse,
    readonly produtosRelacionados: ProdutoRelacionadoResponse[],
  ) {}
}

export class ConsultarProdutosResponse {
  constructor(readonly produtos: ProdutoResponse[]) {}
}

export class FatoProdutoResponse {
  constructor(
    readonly fato: FatoProduto,
    readonly produtoId: string,
    readonly relacionadoId?: string,
  ) {}
}
