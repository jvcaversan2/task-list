import { ApiProperty } from '@nestjs/swagger';
import {
  IsEnum,
  IsInt,
  IsNotEmpty,
  IsPositive,
  IsString,
} from 'class-validator';
import { Type } from 'class-transformer';

export enum TaskStatus {
  Pendente = 'pendente',
  Concluida = 'concluida',
}

export class CreateTaskDto {
  @ApiProperty({ example: 'Comprar pão' })
  @IsString()
  @IsNotEmpty({ message: 'O nome da task é obrigatório.' })
  name: string;

  @ApiProperty({ example: 'Pão integral na padaria da esquina' })
  @IsString()
  @IsNotEmpty({ message: 'A descrição da task é obrigatória.' })
  description: string;

  @ApiProperty({
    enum: TaskStatus,
    enumName: 'TaskStatus',
    example: TaskStatus.Pendente,
  })
  @IsEnum(TaskStatus, {
    message: 'O status deve ser "pendente" ou "concluida".',
  })
  status: TaskStatus;

  @ApiProperty({ example: 1, description: 'ID da categoria' })
  @Type(() => Number)
  @IsInt({ message: 'O categoryId precisa ser um número inteiro.' })
  @IsPositive({ message: 'O categoryId precisa ser maior que zero.' })
  categoryId: number;
}
