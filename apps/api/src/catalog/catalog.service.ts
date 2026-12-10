import { Injectable, NotFoundException } from "@nestjs/common";
import { ContentStatus, ContentType } from "@prisma/client";
import { PrismaService } from "../prisma/prisma.service";

@Injectable()
export class CatalogService {
  constructor(private readonly prisma: PrismaService) {}

  async listMovies(input: {
    page?: number;
    limit?: number;
    query?: string;
    genre?: string;
    type?: ContentType;
  }) {
    const page = Math.max(1, input.page ?? 1);
    const limit = Math.min(40, Math.max(1, input.limit ?? 20));
    const where = {
      status: ContentStatus.PUBLISHED,
      ...(input.type ? { type: input.type } : {}),
      ...(input.genre ? { genres: { some: { genre: { slug: input.genre } } } } : {}),
      ...(input.query
        ? {
            OR: [
              { titleUz: { contains: input.query, mode: "insensitive" as const } },
              { titleRu: { contains: input.query, mode: "insensitive" as const } },
              { titleEn: { contains: input.query, mode: "insensitive" as const } },
            ],
          }
        : {}),
    };

    const [items, total] = await this.prisma.$transaction([
      this.prisma.movie.findMany({
        where,
        orderBy: [{ featured: "desc" }, { publishedAt: "desc" }],
        skip: (page - 1) * limit,
        take: limit,
        include: {
          genres: { include: { genre: true } },
          media: { where: { kind: { in: ["POSTER", "BACKDROP"] } } },
        },
      }),
      this.prisma.movie.count({ where }),
    ]);

    return { items, pagination: { page, limit, total, pages: Math.ceil(total / limit) } };
  }

  async listGenres() {
    return this.prisma.genre.findMany({
      where: { movies: { some: { movie: { status: ContentStatus.PUBLISHED } } } },
      orderBy: { nameUz: "asc" },
    });
  }

  async getBySlug(slug: string) {
    const movie = await this.prisma.movie.findFirst({
      where: { slug, status: ContentStatus.PUBLISHED },
      include: {
        genres: { include: { genre: true } },
        media: { where: { kind: { in: ["POSTER", "BACKDROP", "TRAILER"] } } },
        seasons: { orderBy: { number: "asc" }, include: { episodes: { orderBy: { number: "asc" } } } },
      },
    });

    if (!movie) throw new NotFoundException("Content not found");
    return movie;
  }
}
