import {
  ConflictException,
  HttpException,
  HttpStatus,
  Injectable,
  InternalServerErrorException,
  NotFoundException,
} from '@nestjs/common';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { PrismaService } from 'src/core/prisma/prisma.service';
import { HashingServiceProtocol } from 'src/auth/hash/hashing.service';
import { Role } from '@prisma/client';
import { PayloadTokenDto } from 'src/auth/dto/payload-token.dto';

@Injectable()
export class UserService {
  constructor(
    private prisma: PrismaService,
    private readonly hashingService: HashingServiceProtocol,
  ) {}

  async create(createUserDto: CreateUserDto) {
    const emailExists = await this.prisma.user.findUnique({
      where: { email: createUserDto.email },
    });

    if (emailExists) {
      throw new ConflictException('E-mail já cadastrado');
    }

    const hashedPassword = await this.hashingService.hash(
      createUserDto.password,
    );

    try {
      await this.prisma.user.create({
        data: {
          email: createUserDto.email,
          password: hashedPassword,
        },
      });

      return { message: 'Usuário cadastrado com sucesso' };
    } catch (error) {
      throw new InternalServerErrorException('Erro ao criar usuário');
    }
  }

  async findAll() {
    return this.prisma.user.findMany({
      select: {
        id: true,
        email: true,
        role: true,
        createdAt: true,
      },
    });
  }

  async findOne(id: number) {
    const user = await this.prisma.user.findUnique({
      where: { id },
      select: {
        id: true,
        email: true,
        role: true,
        createdAt: true,
      },
    });

    if (!user) {
      throw new NotFoundException(`Usuário com ID ${id} não encontrado`);
    }

    return user;
  }

  async update(
    id: number,
    updateUserDto: UpdateUserDto,
    tokenPayload: PayloadTokenDto,
  ) {
    try {
      const user = await this.prisma.user.findUnique({
        where: {
          id,
        },
      });

      if (!user) {
        throw new HttpException('Usuário não existe', HttpStatus.BAD_REQUEST);
      }

      if (user.id !== tokenPayload.sub && tokenPayload.role !== Role.ADMIN) {
        throw new HttpException(
          'Você não pode realizar essa ação',
          HttpStatus.BAD_REQUEST,
        );
      }

      const dataUser: { email?: string; password?: string; role?: Role } = {
        email: updateUserDto.email ? updateUserDto.email : user.email,
      };

      if (updateUserDto?.password) {
        const hashedPassword = await this.hashingService.hash(
          updateUserDto.password,
        );
        dataUser['password'] = hashedPassword;
      }

      const updateUser = await this.prisma.user.update({
        where: {
          id: user.id,
        },
        data: {
          email: dataUser.email,
          password: dataUser.password ? dataUser.password : user.password,
        },
        select: {
          id: true,
          email: true,
        },
      });

      return updateUser;
    } catch (error) {
      if (error instanceof HttpException) throw error;
      throw new HttpException(
        'Falha ao Deletar Usuário',
        HttpStatus.BAD_REQUEST,
      );
    }
  }

  async remove(id: number, tokenPayload: PayloadTokenDto) {
    try {
      const user = await this.prisma.user.findUnique({
        where: {
          id: id,
        },
      });
      if (!user) {
        throw new HttpException('Usuário não existe', HttpStatus.BAD_REQUEST);
      }

      if (user.id !== tokenPayload.sub && tokenPayload.role !== Role.ADMIN) {
        throw new HttpException(
          'Você não pode realizar essa ação',
          HttpStatus.BAD_REQUEST,
        );
      }

      await this.prisma.user.delete({
        where: {
          id: user.id,
        },
      });

      return { message: 'Usuário deletado com Sucesso' };
    } catch (error) {
      if (error instanceof HttpException) throw error;
      throw new HttpException(
        'Falha ao Deletar Usuário',
        HttpStatus.BAD_REQUEST,
      );
    }
  }
}
