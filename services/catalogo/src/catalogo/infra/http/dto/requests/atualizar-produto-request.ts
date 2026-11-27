import { IsBoolean, IsNotEmpty, IsOptional, IsString } from 'class-validator';

export class AtualizarProdutoRequest {
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  nome?: string;

  @IsOptional()
  @IsBoolean()
  disponivel?: boolean;
}
