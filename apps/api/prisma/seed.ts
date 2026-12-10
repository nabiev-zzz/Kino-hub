import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const genres = [
  { slug: "drama", nameUz: "Drama", nameRu: "Драма", nameEn: "Drama" },
  { slug: "comedy", nameUz: "Komediya", nameRu: "Комедия", nameEn: "Comedy" },
  { slug: "action", nameUz: "Jangari", nameRu: "Боевик", nameEn: "Action" },
  { slug: "fantasy", nameUz: "Fantastika", nameRu: "Фантастика", nameEn: "Fantasy" },
  { slug: "adventure", nameUz: "Sarguzasht", nameRu: "Приключения", nameEn: "Adventure" },
  { slug: "animation", nameUz: "Animatsiya", nameRu: "Анимация", nameEn: "Animation" },
  { slug: "documentary", nameUz: "Hujjatli", nameRu: "Документальный", nameEn: "Documentary" },
  { slug: "thriller", nameUz: "Triller", nameRu: "Триллер", nameEn: "Thriller" },
];

async function main() {
  for (const genre of genres) {
    await prisma.genre.upsert({
      where: { slug: genre.slug },
      update: genre,
      create: genre,
    });
  }
}

main()
  .catch((error: unknown) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => prisma.$disconnect());
