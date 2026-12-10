import Link from "next/link";
import styles from "./avengers.module.css";

const films = [
  { slug: "qasoskorlar-2012", title: "Qasoskorlar", original: "The Avengers", year: "2012", duration: "2 soat 23 daqiqa", tone: "one", number: "01", description: "Qahramonlar ilk bor birlashib, Yer yuziga tahdid solayotgan kuchga qarshi turadi." },
  { slug: "qasoskorlar-altron-davri-2015", title: "Qasoskorlar: Altron davri", original: "Avengers: Age of Ultron", year: "2015", duration: "2 soat 21 daqiqa", tone: "two", number: "02", description: "Qasoskorlar nazoratdan chiqqan sun’iy intellekt — Altronni to‘xtatishga urinadi." },
  { slug: "qasoskorlar-cheksizlik-jangi-2018", title: "Qasoskorlar: Cheksizlik jangi", original: "Avengers: Infinity War", year: "2018", duration: "2 soat 29 daqiqa", tone: "three", number: "03", description: "Thanos Cheksizlik toshlarini izlar ekan, butun koinot taqdiri xavf ostida qoladi." },
  { slug: "qasoskorlar-intiho-2019", title: "Qasoskorlar: Intiho", original: "Avengers: Endgame", year: "2019", duration: "3 soat 01 daqiqa", tone: "four", number: "04", description: "Omon qolgan qahramonlar yo‘qotilganlarni qaytarish uchun so‘nggi rejani tuzadi." },
];

export default function AvengersCollectionPage() {
  return (
    <main className={styles.page}>
      <header className={styles.nav}>
        <Link href="/" className={styles.brand}><b>K</b>Kino<span>Hub</span></Link>
        <Link href="/" className={styles.back}>← Bosh sahifa</Link>
      </header>
      <section className={styles.hero}>
        <div className={styles.orbit} />
        <p className={styles.kicker}>KINOHUB KOLLEKSIYASI · MARVEL STUDIOS</p>
        <h1>QASOSKORLAR<br /><em>bir jamoa.</em></h1>
        <p className={styles.intro}>To‘rt film. Bitta ulkan hikoya. Qasoskorlar dostonini chiqarilgan tartibda kashf eting.</p>
        <div className={styles.stats}><span>4 FILM</span><i /> <span>2012—2019</span><i /> <span>JANGARI · FANTASTIKA</span></div>
      </section>
      <section className={styles.catalog}>
        <div className={styles.heading}><div><small>MARVEL KINO OLAMI</small><h2>Tomosha qilish tartibi</h2></div><span>01 — 04</span></div>
        <div className={styles.grid}>
          {films.map((film) => (
            <Link href={"/filmlar/" + film.slug} className={styles.card} key={film.slug}>
              <div className={styles.poster + " " + styles[film.tone]}>
                <span className={styles.number}>{film.number}</span>
                <span className={styles.symbol}>✦</span>
                <span className={styles.posterTitle}>MARVEL<br />STUDIOS</span>
              </div>
              <div className={styles.details}><div><h3>{film.title}</h3><p>{film.original}</p><small>{film.year} · {film.duration}</small></div><span className={styles.arrow}>↗</span></div>
              <p className={styles.description}>{film.description}</p>
            </Link>
          ))}
        </div>
        <aside className={styles.notice}><b>Tomosha holati</b><p>Filmlar katalogga kiritilgan. To‘liq videoni namoyish qilish huquqi va litsenziyalangan video manbasi tasdiqlanmaguncha pleer bloklangan. KinoHub noqonuniy nusxalarni joylamaydi.</p></aside>
      </section>
      <footer className={styles.footer}>© 2026 KinoHub <span>Hikoyalar bir joyda.</span></footer>
    </main>
  );
}
