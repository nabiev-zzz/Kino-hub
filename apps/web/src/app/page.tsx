"use client";

const films = [
  { title: "Qasoskorlar", original: "The Avengers", year: "2012", slug: "qasoskorlar-2012", poster: "https://image.tmdb.org/t/p/w500/RYMX2wcKCBAr24UyPD7xwmjaTn.jpg", backdrop: "https://image.tmdb.org/t/p/w1280/9BBTo63ANSmhC4e6r62OJFuK2GL.jpg" },
  { title: "Qasoskorlar: Altron davri", original: "Avengers: Age of Ultron", year: "2015", slug: "qasoskorlar-altron-davri-2015", poster: "https://image.tmdb.org/t/p/w500/4ssDuvEDkSArWEdyBl2X5EHvYKU.jpg" },
  { title: "Qasoskorlar: Cheksizlik jangi", original: "Avengers: Infinity War", year: "2018", slug: "qasoskorlar-cheksizlik-jangi-2018", poster: "https://image.tmdb.org/t/p/w500/7WsyChQLEftFiDOVTGkv3hFpyyt.jpg" },
  { title: "Qasoskorlar: Intiho", original: "Avengers: Endgame", year: "2019", slug: "qasoskorlar-intiho-2019", poster: "https://image.tmdb.org/t/p/w500/or06FN3Dka5tukK1e9sl16pB3iy.jpg" },
];

export default function HomePage() {
  return (
    <main className="site-shell">
      <header className="topbar">
        <a className="brand" href="/" aria-label="KinoHub bosh sahifa"><span className="brand-mark">K</span>Kino<span>Hub</span></a>
        <nav className="main-nav" aria-label="Asosiy navigatsiya"><a className="active" href="/">Bosh sahifa</a><a href="#movies">Filmlar</a><a href="#collection">Kolleksiyalar</a></nav>
        <div className="header-actions"><a className="language-button" href="#movies">UZ <span>⌄</span></a><button className="theme-button" aria-label="Rang rejimini almashtirish" type="button" onClick={() => { document.documentElement.dataset.theme = document.documentElement.dataset.theme === "light" ? "dark" : "light"; }}>◐</button></div>
      </header>
      <section className="hero avengers-hero" style={{backgroundImage: `linear-gradient(90deg,rgba(7,7,12,.98) 0%,rgba(7,7,12,.82) 42%,rgba(7,7,12,.12) 100%),url(https://image.tmdb.org/t/p/w1280/7RyHsO4yDXtBv1zUU3mTpHeQ0d5.jpg)`}}>
        <div className="hero-content"><div className="eyebrow"><span className="live-dot" /> KINOHUB · MAXSUS KOLLEKSIYA</div><p className="hero-kicker">MARVEL STUDIOS · 2019</p><h1>Qasoskorlar:<br /><em>Intiho.</em></h1><p className="hero-copy">Koinot taqdiri hal bo‘ladigan yakuniy jang. Qasoskorlar dostonining to‘rt filmini bir joyda kashf eting.</p><div className="hero-meta"><span>2012—2019</span><span>4 ta film</span><span className="quality">MARVEL</span></div><div className="hero-actions"><a className="primary-button" href="/qasoskorlar">▶ &nbsp; Kolleksiyani ko‘rish</a><a className="secondary-button" href="/filmlar/qasoskorlar-intiho-2019">Batafsil ma’lumot</a></div></div><div className="hero-caption">MARVEL CINEMATIC UNIVERSE</div>
      </section>
      <section className="catalog-section" id="movies"><div className="section-heading"><div><p className="section-kicker">MARVEL KINO OLAMI</p><h2>Qasoskorlar — 4 film</h2></div><a href="/qasoskorlar">Barchasini ko‘r <span>↗</span></a></div>
        <div className="movie-grid">{films.map((film, index) => <a className="movie-card" href={"/filmlar/" + film.slug} key={film.slug}><div className="poster real-poster"><img src={film.poster} alt={film.original + " official movie poster"} loading={index < 2 ? "eager" : "lazy"} /><span className="poster-number">0{index + 1}</span><span className="poster-label">MARVEL</span></div><div className="movie-info"><div><h3>{film.title}</h3><p>{film.year} <span>·</span> Jangari / Fantastika</p></div><span className="rating">↗</span></div></a>)}</div>
      </section>
      <section className="membership" id="collection"><div><p className="section-kicker">KINOHUB KOLLEKSIYALARI</p><h2>Katta hikoyalar.<br />Haqiqiy kino muhiti.</h2></div><p>KinoHub katalogi litsenziyalangan kontentlar bilan bosqichma-bosqich kengayadi. Har bir film sahifasida ma’lumot va tomosha holati aniq ko‘rsatiladi.</p><a href="/qasoskorlar">Kolleksiyaga o‘tish ↗</a></section>
      <footer><a className="brand" href="/"><span className="brand-mark">K</span>Kino<span>Hub</span></a><p>© 2026 KinoHub. Barcha huquqlar himoyalangan.</p><span>Hikoyalar bir joyda.</span></footer>
    </main>
  );
}
