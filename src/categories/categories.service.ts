import {
  ConflictException,
  Injectable,
  InternalServerErrorException,
  NotFoundException,
} from '@nestjs/common';
import { CreateCategoryDto } from './dto/create-category.dto';
import { UpdateCategoryDto } from './dto/update-category.dto';
import { PayloadTokenDto } from 'src/auth/dto/payload-token.dto';
import { PrismaService } from 'src/core/prisma/prisma.service';

@Injectable()
export class CategoriesService {
  constructor(private readonly prisma: PrismaService) {}

  private async getOwnedCategory(userId: number, categoryId: number) {
    const category = await this.prisma.categories.findFirst({
      where: { id: categoryId, userId },
    });
    if (!category) throw new NotFoundException('Categoria não encontrada.');
    return category;
  }

  async create(dto: CreateCategoryDto, token: PayloadTokenDto) {
    try {
      return await this.prisma.categories.create({
        data: {
          name: dto.name,
          description: dto.description,
          userId: token.sub,
        },
      });
    } catch (err: any) {
      if (err?.code === 'P2002') {
        throw new ConflictException(
          'Já existe uma categoria com esse nome para este usuário.',
        );
      }
      throw new InternalServerErrorException('Erro ao criar categoria.');
    }
  }

  async findAll(userId: number) {
    try {
      return await this.prisma.categories.findMany({
        where: { userId },
        orderBy: { createdAt: 'desc' },
      });
    } catch {
      throw new InternalServerErrorException('Erro ao listar categorias.');
    }
  }

  async findOne(userId: number, categoryId: number) {
    try {
      return await this.getOwnedCategory(userId, categoryId);
    } catch (err: any) {
      if (err?.status) throw err;
      throw new InternalServerErrorException('Erro ao buscar categoria.');
    }
  }

  async update(categoryId: number, userId: number, dto: UpdateCategoryDto) {
    try {
      await this.getOwnedCategory(userId, categoryId);
      return await this.prisma.categories.update({
        where: { id: categoryId },
        data: dto,
      });
    } catch (err: any) {
      if (err?.code === 'P2002') {
        throw new ConflictException(
          'Já existe uma categoria com esse nome para este usuário.',
        );
      }
      if (err?.status) throw err;
      throw new InternalServerErrorException('Erro ao atualizar categoria.');
    }
  }

  async remove(categoryId: number, userId: number) {
    try {
      await this.getOwnedCategory(userId, categoryId);
      await this.prisma.categories.delete({ where: { id: categoryId } });
      return { message: 'Categoria removida com sucesso.' };
    } catch (err: any) {
      if (err?.status) throw err;
      throw new InternalServerErrorException('Erro ao remover categoria.');
    }
  }
}
