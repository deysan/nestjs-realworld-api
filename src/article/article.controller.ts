import { Controller } from '@nestjs/common';
import { ArticleService } from './article.service.js';

@Controller('articles')
export class ArticleController {
  constructor(private readonly articleService: ArticleService) {}
}
