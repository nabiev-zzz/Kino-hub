import { Controller, Get, Param, Query } from "@nestjs/common";
import { ContentType } from "@prisma/client";
import { CatalogService } from "./catalog.service";

@Controller("catalog")
export class CatalogController {
  constructor(private readonly catalogService: CatalogService) {}

  @Get("movies")
  listMovies(
    @Query("page") page?: string,
    @Query("limit") limit?: string,
    @Query("q") query?: string,
    @Query("genre") genre?: string,
    @Query("type") type?: string,
  ) {
    const contentType = type?.toUpperCase();
    return this.catalogService.listMovies({
      page: page ? Number(page) : undefined,
      limit: limit ? Number(limit) : undefined,
      query: query?.trim() || undefined,
      genre: genre?.trim() || undefined,
      type: contentType === "MOVIE" || contentType === "SERIES" ? contentType as ContentType : undefined,
    });
  }

  @Get("genres")
  listGenres() {
    return this.catalogService.listGenres();
  }

  @Get("movies/:slug")
  getMovie(@Param("slug") slug: string) {
    return this.catalogService.getBySlug(slug);
  }
}
