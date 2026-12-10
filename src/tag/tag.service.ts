import { Injectable } from '@nestjs/common';
import { InjectDataSource } from '@nestjs/typeorm';
import { DataSource } from 'typeorm';

@Injectable()
export class TagService {
  constructor(
    @InjectDataSource()
    private readonly dataSource: DataSource,
  ) {}

  /**
   * Every tag used by at least one article, most used first.
   *
   * Tags live only in articles.tagList ("dragons,training"), so the list
   * always matches the articles: a new tag shows up with its first article
   * and goes away with its last one. There is no separate table to keep in
   * step. string_to_array splits the column, unnest turns the array into
   * rows, and GROUP BY counts each tag.
   */
  async findAll(): Promise<string[]> {
    const rows = await this.dataSource.query<{ tag: string }[]>(
      `SELECT tag
       FROM articles, unnest(string_to_array(articles."tagList", ',')) AS tag
       WHERE tag <> ''
       GROUP BY tag
       ORDER BY COUNT(*) DESC, tag`,
    );
    return rows.map((row) => row.tag);
  }
}
