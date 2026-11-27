import { IsNotEmpty, IsString } from 'class-validator';

export class CategoriaRequest {
  @IsString()
  @IsNotEmpty()
  id!: string;

  @IsString()
  @IsNotEmpty()
  nome!: string;
}
