import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString } from 'class-validator';

export class CreateCategoryDto {
  @ApiProperty({ example: 'Trabalho', description: 'Nome da categoria' })
  @IsString()
  @IsNotEmpty({ message: 'O nome da categoria é obrigatório.' })
  name: string;

  @ApiProperty({
    example: 'Tarefas relacionadas ao trabalho',
    description: 'Descrição da categoria',
  })
  @IsString()
  @IsNotEmpty({ message: 'A descrição da categoria é obrigatória.' })
  description: string;
}
