import { BadRequestException, Injectable, PipeTransform } from '@nestjs/common';
import { TaskStatus } from 'src/tasks/dto/create-task.dto';

@Injectable()
export class OptionalStatusPipe
  implements PipeTransform<string | undefined, TaskStatus | undefined>
{
  transform(value?: string) {
    if (value === undefined) return undefined;
    const v = String(value).toLowerCase();
    if (v !== TaskStatus.Pendente && v !== TaskStatus.Concluida) {
      throw new BadRequestException(
        'status deve ser "pendente" ou "concluida"',
      );
    }
    return v as TaskStatus;
  }
}
