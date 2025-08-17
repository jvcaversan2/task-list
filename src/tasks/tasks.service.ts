import {
  Injectable,
  InternalServerErrorException,
  NotFoundException,
} from '@nestjs/common';
import { CreateTaskDto, TaskStatus } from './dto/create-task.dto';
import { UpdateTaskDto } from './dto/update-task.dto';
import { PayloadTokenDto } from 'src/auth/dto/payload-token.dto';
import { PrismaService } from 'src/core/prisma/prisma.service';

@Injectable()
export class TasksService {
  constructor(private readonly prisma: PrismaService) {}

  private readonly taskInclude = {
    category: { select: { id: true, name: true } },
  };

  private async assertCategoryOwnedByUser(userId: number, categoryId: number) {
    const category = await this.prisma.categories.findFirst({
      where: { id: categoryId, userId },
      select: { id: true },
    });
    if (!category) {
      throw new NotFoundException(
        'Categoria não encontrada para este usuário.',
      );
    }
  }

  private async assertTaskOwnedByUser(userId: number, taskId: number) {
    const exists = await this.prisma.task.findFirst({
      where: { id: taskId, userId },
      select: { id: true },
    });
    if (!exists) {
      throw new NotFoundException(
        'Task não encontrada ou não pertence ao usuário.',
      );
    }
  }

  async create(dto: CreateTaskDto, tokenPayload: PayloadTokenDto) {
    try {
      const userId = tokenPayload.sub;
      await this.assertCategoryOwnedByUser(userId, dto.categoryId);
      return await this.prisma.task.create({
        data: { ...dto, userId },
        include: this.taskInclude,
      });
    } catch (err: any) {
      if (err?.status) throw err;
      throw new InternalServerErrorException('Erro ao criar task.');
    }
  }

  async findAll(userId: number, status?: TaskStatus, categoryId?: number) {
    try {
      return await this.prisma.task.findMany({
        where: {
          userId,
          ...(status
            ? { status: { equals: status, mode: 'insensitive' as const } }
            : {}),
          ...(categoryId !== undefined ? { categoryId } : {}),
        },
        orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
        include: { category: { select: { id: true, name: true } } },
      });
    } catch (err: any) {
      if (err?.status) throw err;
      throw new InternalServerErrorException('Erro ao listar tasks.');
    }
  }

  async findOne(userId: number, taskId: number) {
    try {
      await this.assertTaskOwnedByUser(userId, taskId);
      return await this.prisma.task.findUnique({
        where: { id: taskId },
        include: this.taskInclude,
      });
    } catch (err: any) {
      if (err?.status) throw err;
      throw new InternalServerErrorException('Erro ao buscar task.');
    }
  }

  async update(taskId: number, userId: number, dto: UpdateTaskDto) {
    try {
      await this.assertTaskOwnedByUser(userId, taskId);
      if (dto.categoryId !== undefined) {
        await this.assertCategoryOwnedByUser(userId, dto.categoryId);
      }
      return await this.prisma.task.update({
        where: { id: taskId },
        data: dto,
        include: this.taskInclude,
      });
    } catch (err: any) {
      if (err?.status) throw err;
      throw new InternalServerErrorException('Erro ao atualizar task.');
    }
  }

  async remove(taskId: number, userId: number) {
    try {
      await this.assertTaskOwnedByUser(userId, taskId);
      await this.prisma.task.delete({ where: { id: taskId } });
      return { message: 'Task removida com sucesso.' };
    } catch (err: any) {
      if (err?.status) throw err;
      throw new InternalServerErrorException('Erro ao remover task.');
    }
  }
}
