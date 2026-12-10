import { Controller, Get } from '@nestjs/common';
import { TagService } from './tag.service.js';

@Controller('tags')
export class TagController {
  constructor(private readonly tagService: TagService) {}

  @Get()
  async findAll(): Promise<{ tags: string[] }> {
    return { tags: await this.tagService.findAll() };
  }
}
