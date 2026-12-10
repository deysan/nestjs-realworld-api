import { Controller, Get } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { TagService } from './tag.service.js';
import { TagsResponse } from './types/tagsResponse.type.js';

@ApiTags('Tags')
@Controller('tags')
export class TagController {
  constructor(private readonly tagService: TagService) {}

  @Get()
  @ApiOperation({ summary: 'Tags used by articles, most used first' })
  async findAll(): Promise<TagsResponse> {
    return { tags: await this.tagService.findAll() };
  }
}
