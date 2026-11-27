import { Type } from 'class-transformer';
import { IsBoolean, IsDefined, IsNotEmpty, IsString, ValidateNested } from 'class-validator';
import { CategoriaRequest } from './categoria-request';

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
