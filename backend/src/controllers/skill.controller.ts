import { Controller, Get } from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiOkResponse,
} from '@nestjs/swagger';

import { SkillService } from '../services/skill.service';
import { Skill } from '../entities/skill.entity';
import { Public } from '../common/decorators/public.decorator';

@ApiTags('Skills - Chuyên môn người lao động')
@Controller('skills')
export class SkillController {
  constructor(private readonly skillService: SkillService) { }

  @Public()
  @Get()
  @ApiOperation({ summary: 'Lấy danh sách chuyên môn' })
  @ApiOkResponse({
    description: 'Lấy danh sách chuyên môn thành công',
    type: [Skill],
  })
  async findAll(): Promise<Skill[]> {
    return this.skillService.findAll();
  }
}