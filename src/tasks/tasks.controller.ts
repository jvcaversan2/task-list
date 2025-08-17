import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
  ParseIntPipe,
  Query,
} from '@nestjs/common';
import { TasksService } from './tasks.service';
import { CreateTaskDto, TaskStatus } from './dto/create-task.dto';
import { UpdateTaskDto } from './dto/update-task.dto';
import { AuthTokenGuard } from 'src/auth/guard/auth-token.guard';
import { TokenPayloadParam } from 'src/auth/params/token-payload.param';
import { PayloadTokenDto } from 'src/auth/dto/payload-token.dto';
import { OptionalParseIntPipe } from 'src/commons/pipes/optional-parse-int.pipe';
import { OptionalStatusPipe } from 'src/commons/pipes/optional-status.pipe';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';

@ApiTags('Tasks')
@ApiBearerAuth('bearer')
@UseGuards(AuthTokenGuard)
@Controller('tasks')
export class TasksController {
  constructor(private readonly tasksService: TasksService) {}

  @Post()
  create(
    @Body() createTaskDto: CreateTaskDto,
    @TokenPayloadParam() tokenPayload: PayloadTokenDto,
  ) {
    return this.tasksService.create(createTaskDto, tokenPayload);
  }

  @Get()
  findAll(
    @TokenPayloadParam() token: PayloadTokenDto,
    @Query('status', new OptionalStatusPipe()) status?: TaskStatus,
    @Query('categoryId', new OptionalParseIntPipe()) categoryId?: number,
  ) {
    const catId = categoryId ? Number(categoryId) : undefined;
    return this.tasksService.findAll(token.sub, status, catId);
  }

  @Get(':id')
  findOne(
    @Param('id', ParseIntPipe) id: number,
    @TokenPayloadParam() tokenPayload: PayloadTokenDto,
  ) {
    return this.tasksService.findOne(tokenPayload.sub, id);
  }

  @Patch(':id')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateTaskDto: UpdateTaskDto,
    @TokenPayloadParam() tokenPayload: PayloadTokenDto,
  ) {
    return this.tasksService.update(id, tokenPayload.sub, updateTaskDto);
  }

  @Delete(':id')
  remove(
    @Param('id', ParseIntPipe) id: number,
    @TokenPayloadParam() tokenPayload: PayloadTokenDto,
  ) {
    return this.tasksService.remove(id, tokenPayload.sub);
  }
}
