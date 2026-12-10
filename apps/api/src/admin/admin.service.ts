import { BadRequestException, Injectable, NotFoundException } from "@nestjs/common";
import { ContentStatus, ContentType, Prisma } from "@prisma/client";
import { PrismaService } from "../prisma/prisma.service";

type MovieInput = {
  titleUz: string;
  slug: string;
  synopsisUz: string;
  titleRu?: string | null;
  titleEn?: string | null;
  synopsisRu?: string | null;
  synopsisEn?: string | null;
  type?: ContentType;
  releaseYear?: number | null;
  durationMinutes?: number | null;
  ageRating?: string | null;
  country?: string | null;
  director?: string | null;
  cast?: string[];
  featured?: boolean;
  genreIds?: string[];
};

@Injectable()
export class AdminService {
  constructor(private readonly prisma: PrismaService) {}

  async list(input: { page?: number; limit?: number; status?: string }) {
    const page = Number.isFinite(input.page) ? Math.max(1, input.page ?? 1) : 1;
    const limit = Number.isFinite(input.limit) ? Math.min(100, Math.max(1, input.limit ?? 20)) : 20;
    const status = input.status?.toUpperCase();
    if (status && !Object.values(ContentStatus).includes(status as ContentStatus)) {
      throw new BadRequestException("status must be DRAFT, PUBLISHED or ARCHIVED");
    }
    const where = status ? { status: status as ContentStatus } : {};
    const [items, total] = await this.prisma.$transaction([
      this.prisma.movie.findMany({
        where,
        orderBy: { updatedAt: "desc" },
        skip: (page - 1) * limit,
        take: limit,
        include: { genres: { include: { genre: true } }, media: true },
      }),
      this.prisma.movie.count({ where }),
    ]);
    return { items, pagination: { page, limit, total, pages: Math.ceil(total / limit) } };
  }

  async create(body: Record<string, unknown>) {
    const input = this.validate(body, true);
    const data: Prisma.MovieCreateInput = {
      titleUz: input.titleUz,
      slug: input.slug,
      synopsisUz: input.synopsisUz,
      titleRu: input.titleRu ?? null,
      titleEn: input.titleEn ?? null,
      synopsisRu: input.synopsisRu ?? null,
      synopsisEn: input.synopsisEn ?? null,
      type: input.type ?? ContentType.MOVIE,
      status: ContentStatus.DRAFT,
      releaseYear: input.releaseYear ?? null,
      durationMinutes: input.durationMinutes ?? null,
      ageRating: input.ageRating ?? null,
      country: input.country ?? null,
      director: input.director ?? null,
      cast: input.cast ?? [],
      featured: input.featured ?? false,
      ...(input.genreIds?.length ? {
        genres: { create: input.genreIds.map((id) => ({ genre: { connect: { id } } })) },
      } : {}),
    };
    return this.prisma.movie.create({ data, include: { genres: { include: { genre: true } } } });
  }

  async update(id: string, body: Record<string, unknown>) {
    const input = this.validate(body, false);
    const data: Prisma.MovieUpdateInput = {};
    const fields: (keyof MovieInput)[] = [
      "titleUz", "slug", "synopsisUz", "titleRu", "titleEn", "synopsisRu", "synopsisEn",
      "type", "releaseYear", "durationMinutes", "ageRating", "country", "director", "cast", "featured",
    ];
    for (const field of fields) {
      if (input[field] !== undefined) Object.assign(data, { [field]: input[field] });
    }
    if (input.genreIds !== undefined) {
      data.genres = {
        deleteMany: {},
        create: input.genreIds.map((genreId) => ({ genre: { connect: { id: genreId } } })),
      };
    }
    try {
      return await this.prisma.movie.update({
        where: { id },
        data,
        include: { genres: { include: { genre: true } }, media: true },
      });
    } catch {
      throw new NotFoundException("Movie not found or update could not be completed");
    }
  }

  async publish(id: string) {
    return this.changeStatus(id, ContentStatus.PUBLISHED);
  }

  async archive(id: string) {
    return this.changeStatus(id, ContentStatus.ARCHIVED);
  }

  private async changeStatus(id: string, status: ContentStatus) {
    try {
      return await this.prisma.movie.update({
        where: { id },
        data: {
          status,
          publishedAt: status === ContentStatus.PUBLISHED ? new Date() : undefined,
        },
      });
    } catch {
      throw new NotFoundException("Movie not found");
    }
  }

  private validate(body: Record<string, unknown>, creating: boolean): MovieInput {
    const allowed = new Set([
      "titleUz", "slug", "synopsisUz", "titleRu", "titleEn", "synopsisRu", "synopsisEn",
      "type", "releaseYear", "durationMinutes", "ageRating", "country", "director", "cast",
      "featured", "genreIds",
    ]);
    for (const key of Object.keys(body)) {
      if (!allowed.has(key)) throw new BadRequestException(`Unsupported field: ${key}`);
    }
    const input = body as Partial<MovieInput>;
    for (const key of ["titleUz", "synopsisUz"] as const) {
      if ((creating || input[key] !== undefined) &&
          (typeof input[key] !== "string" || !input[key]?.trim())) {
        throw new BadRequestException(`${key} is required`);
      }
    }
    if (creating || input.slug !== undefined) {
      if (typeof input.slug !== "string" || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(input.slug)) {
        throw new BadRequestException("slug must contain lowercase letters, numbers and hyphens");
      }
    }

    const textFields = ["titleUz", "titleRu", "titleEn", "synopsisUz", "synopsisRu", "synopsisEn",
      "ageRating", "country", "director"] as const;
    for (const key of textFields) {
      const value = input[key];
      if (value !== undefined && value !== null && typeof value !== "string") {
        throw new BadRequestException(`${key} must be a string or null`);
      }
    }
    if (input.type !== undefined && !Object.values(ContentType).includes(input.type)) {
      throw new BadRequestException("type must be MOVIE or SERIES");
    }
    for (const key of ["releaseYear", "durationMinutes"] as const) {
      const value = input[key];
      const maximum = key === "releaseYear" ? 2100 : 1000;
      if (value !== undefined && value !== null &&
          (!Number.isInteger(value) || value < 1 || value > maximum)) {
        throw new BadRequestException(`${key} must be an integer from 1 to ${maximum}`);
      }
    }
    if (input.cast !== undefined &&
        (!Array.isArray(input.cast) || input.cast.some((v) => typeof v !== "string"))) {
      throw new BadRequestException("cast must be an array of strings");
    }
    if (input.genreIds !== undefined &&
        (!Array.isArray(input.genreIds) || input.genreIds.some((v) => typeof v !== "string" || !v.trim()) ||
          new Set(input.genreIds).size !== input.genreIds.length)) {
      throw new BadRequestException("genreIds must contain unique non-empty genre IDs");
    }
    if (input.featured !== undefined && typeof input.featured !== "boolean") {
      throw new BadRequestException("featured must be boolean");
    }
    return input as MovieInput;
  }
}
