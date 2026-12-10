"use client";

const films = [
  { title: "Yulduzlar orasida", original: "Across the Stars", year: 2025, genre: "Fantastika", rating: "8.7", tone: "violet", label: "Tavsiya" },
  { title: "So‘nggi manzil", original: "The Last Horizon", year: 2024, genre: "Sarguzasht", rating: "8.2", tone: "blue", label: "Mashhur" },
  { title: "Sokin shahar", original: "Quiet City", year: 2025, genre: "Drama", rating: "7.9", tone: "rose", label: "Yangi" },
  { title: "Qora kod", original: "Black Code", year: 2023, genre: "Triller", rating: "8.4", tone: "slate", label: "Top 10" },
];

const rows = [
  { title: "Bugun tomosha qilish uchun", items: films },
  { title: "Tomoshabinlar tanlovi", items: [...films].reverse() },
];

export default function HomePage() {
  return (
    <main className="site-shell">
      <header className="topbar">
        <a className="brand" href="#" aria-label="KinoHub bosh sahifa"><span className="brand-mark">K</span>Kino<span>Hub</span></a>
        <nav className="main-nav" aria-label="Asosiy navigatsiya">
          <a className="active" href="#">Bosh sahifa</a><a href="#movies">Filmlar</a><a href="#series">Seriallar</a><a href="#genres">Janrlar</a>
        </nav>
        <div className="header-actions">
          <button className="icon-button" aria-label="Qidirish">⌕</button>
          <button className="language-button">UZ <span>⌄</span></button>
          <button className="theme-button" aria-label="Rang rejimini almashtirish" type="button" onClick={() => { document.documentElement.dataset.theme = document.documentElement.dataset.theme === "light" ? "dark" : "light"; }}>◐</button>
          <a className="login-button" href="#login">Kirish</a>
        </div>
      </header>

      <section className="hero">
        <div className="hero-backdrop" />
        <div className="hero-content">
          <div className="eyebrow"><span className="live-dot" /> KINOHUB ORIGINALS <span className="eyebrow-line" /></div>
          <p className="hero-kicker">HAFTA TAVSIYASI · 2025</p>
          <h1>Har bir hikoya<br /><em>yangi olam.</em></h1>
          <p className="hero-copy">Sevimli filmlaringizni kashf eting. Katta hikoyalar, unutilmas lahzalar va yangi taassurotlar — barchasi bir joyda.</p>
          <div className="hero-meta"><span>★ 8.7</span><span>Fantastika</span><span>2 soat 08 daqiqa</span><span className="quality">4K</span></div>
          <div className="hero-actions"><a className="primary-button" href="#movies">▶ &nbsp; Filmlarni ko‘rish</a><a className="secondary-button" href="#about">Batafsil ma’lumot</a></div>
        </div>
        <div className="hero-index"><span>01</span><i /> 04</div>
        <div className="hero-caption">TAVSIYA ETILGAN KONTENT</div>
      </section>

      <section className="catalog-section" id="movies">
        <div className="section-heading"><div><p className="section-kicker">SIZ UCHUN TANLANDI</p><h2>Ommabop filmlar</h2></div><a href="#all">Barchasini ko‘r <span>↗</span></a></div>
        <div className="movie-grid">
          {films.map((film, index) => <article className="movie-card" key={film.title}>
            <div className={`poster poster-${film.tone}`}><span className="poster-number">0{index + 1}</span><span className="poster-symbol">{["✦", "◈", "◉", "⌘"][index]}</span><span className="poster-label">{film.label}</span><span className="poster-bottom">{film.original}</span></div>
            <div className="movie-info"><div><h3>{film.title}</h3><p>{film.year} <span>·</span> {film.genre}</p></div><span className="rating">★ {film.rating}</span></div>
          </article>)}
        </div>
      </section>

      {rows.slice(1).map(row => <section className="catalog-section compact-section" key={row.title}><div className="section-heading"><div><p className="section-kicker">KINOHUB TANLOVI</p><h2>{row.title}</h2></div><a href="#all">Barchasini ko‘r <span>↗</span></a></div><div className="text-strip">{row.items.map(item => <span key={item.title}>{item.title}</span>)}</div></section>)}

      <section className="avengers-feature"><div><p className="section-kicker">MAXSUS KOLLEKSIYA · MARVEL STUDIOS</p><h2>Qasoskorlar dostoni</h2><p>To‘rt filmni chiqarilgan tartibda kashf eting.</p></div><a href="/qasoskorlar">Kolleksiyani ko‘r <span>↗</span></a></section>

      <section className="membership" id="about"><div><p className="section-kicker">KINOHUB BILAN</p><h2>Yaxshi hikoyalar<br />shu yerdan boshlanadi.</h2></div><p>Kino olamini kashf eting. Platformadagi tomosha imkoniyatlari kontent litsenziyasi va hududiy mavjudlikka bog‘liq.</p><a href="#login">Hisob yaratish ↗</a></section>
      <footer><a className="brand" href="#"><span className="brand-mark">K</span>Kino<span>Hub</span></a><p>© 2026 KinoHub. Barcha huquqlar himoyalangan.</p><span>Hikoyalar bir joyda.</span></footer>
    </main>
  );
}
