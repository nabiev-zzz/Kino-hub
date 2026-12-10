import Link from "next/link";
import { notFound } from "next/navigation";
import styles from "./film.module.css";

const films: Record<string, { title: string; original: string; year: number; duration: string; director: string; cast: string; synopsis: string; tone: string; order: string; poster: string }> = {
  "qasoskorlar-2012": { title: "Qasoskorlar", original: "The Avengers", year: 2012, duration: "143 daqiqa", director: "Joss Whedon", cast: "Robert Downey Jr., Chris Evans, Mark Ruffalo, Chris Hemsworth, Scarlett Johansson, Jeremy Renner", synopsis: "Nik Fyuri Yer yuziga tahdid solayotgan xavfga qarshi Temir odam, Kapitan Amerika, Tor, Xalk, Qora beva va Hawkeyeni bir jamoaga birlashtiradi.", tone: "one", order: "01", poster: "https://image.tmdb.org/t/p/w500/RYMX2wcKCBAr24UyPD7xwmjaTn.jpg" },
  "qasoskorlar-altron-davri-2015": { title: "Qasoskorlar: Altron davri", original: "Avengers: Age of Ultron", year: 2015, duration: "141 daqiqa", director: "Joss Whedon", cast: "Robert Downey Jr., Chris Evans, Mark Ruffalo, Chris Hemsworth, Scarlett Johansson, Jeremy Renner", synopsis: "Qasoskorlar tinchlikni saqlash dasturi Altron nazoratidan chiqib ketgach, insoniyatni yangi xavfdan himoya qilishga majbur bo‘ladi.", tone: "two", order: "02", poster: "https://image.tmdb.org/t/p/w500/t90Y3G8UGQp0f0DrP60wRu9gfrH.jpg" },
  "qasoskorlar-cheksizlik-jangi-2018": { title: "Qasoskorlar: Cheksizlik jangi", original: "Avengers: Infinity War", year: 2018, duration: "149 daqiqa", director: "Anthony Russo, Joe Russo", cast: "Robert Downey Jr., Chris Evans, Chris Hemsworth, Josh Brolin, Mark Ruffalo, Scarlett Johansson", synopsis: "Qudratli Thanos oltita Cheksizlik toshini qo‘lga kiritishga intiladi. Qasoskorlar va ularning ittifoqchilari butun koinot taqdirini hal qiladigan jangga kirishadi.", tone: "three", order: "03", poster: "https://image.tmdb.org/t/p/w500/7WsyChQLEftFiDOVTGkv3hFpyyt.jpg" },
  "qasoskorlar-intiho-2019": { title: "Qasoskorlar: Intiho", original: "Avengers: Endgame", year: 2019, duration: "181 daqiqa", director: "Anthony Russo, Joe Russo", cast: "Robert Downey Jr., Chris Evans, Chris Hemsworth, Mark Ruffalo, Scarlett Johansson, Jeremy Renner", synopsis: "Koinotdagi halokatli voqealardan keyin tirik qolgan qahramonlar yo‘qotishlarni ortga qaytarish va kelajakni saqlab qolish uchun so‘nggi rejani amalga oshiradi.", tone: "four", order: "04", poster: "https://image.tmdb.org/t/p/w500/or06FN3Dka5tukK1e9sl16pB3iy.jpg" },
};

export function generateStaticParams() { return Object.keys(films).map((slug) => ({ slug })); }

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const film = films[slug];
  return { title: film ? film.title + " — KinoHub" : "Film topilmadi — KinoHub", description: film?.synopsis ?? "KinoHub film katalogi." };
}

export default async function FilmPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const film = films[slug];
  if (!film) notFound();
  return (
    <main className={styles.page}>
      <header className={styles.nav}><Link href="/" className={styles.brand}><b>K</b>Kino<span>Hub</span></Link><Link href="/qasoskorlar" className={styles.back}>← Qasoskorlar to‘plami</Link></header>
      <section className={styles.hero}>
        <div className={styles.art + " " + styles[film.tone]}><img className={styles.artImage} src={film.poster} alt={film.original + " official poster"} /><span>{film.order}</span></div>
        <div className={styles.copy}><p className={styles.kicker}>MARVEL STUDIOS · {film.year}</p><h1>{film.title}</h1><p className={styles.original}>{film.original}</p><div className={styles.meta}><span>{film.year}</span><i/> <span>{film.duration}</span><i/> <span>Jangari · Fantastika</span></div><p className={styles.synopsis}>{film.synopsis}</p><button className={styles.disabled} disabled>▶ To‘liq film hozircha mavjud emas</button><p className={styles.license}>Litsenziyalangan video manbasi tasdiqlangach, tomosha qilish tugmasi faollashadi.</p></div>
      </section>
      <section className={styles.info}><div><small>REJISSYOR</small><p>{film.director}</p></div><div><small>AKTYORLAR</small><p>{film.cast}</p></div></section>
      <footer className={styles.footer}>© 2026 KinoHub <Link href="/qasoskorlar">Barcha Qasoskorlar filmlari ↗</Link></footer>
    </main>
  );
}
