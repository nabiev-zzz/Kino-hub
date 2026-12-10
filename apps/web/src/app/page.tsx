const films = [
  { title: "Qasoskorlar", original: "The Avengers", year: 2012, slug: "qasoskorlar-2012", poster: "https://image.tmdb.org/t/p/w500/RYMX2wcKCBAr24UyPD7xwmjaTn.jpg", genres: "Jangari · Fantastika", rating: "8.0" },
  { title: "Qasoskorlar: Altron davri", original: "Avengers: Age of Ultron", year: 2015, slug: "qasoskorlar-altron-davri-2015", poster: "https://image.tmdb.org/t/p/w500/4ssDuvEDkSArWEdyBl2X5EHvYKU.jpg", genres: "Jangari · Sarguzasht", rating: "7.3" },
  { title: "Qasoskorlar: Cheksizlik jangi", original: "Avengers: Infinity War", year: 2018, slug: "qasoskorlar-cheksizlik-jangi-2018", poster: "https://image.tmdb.org/t/p/w500/7WsyChQLEftFiDOVTGkv3hFpyyt.jpg", genres: "Jangari · Fantastika", rating: "8.4" },
  { title: "Qasoskorlar: Intiho", original: "Avengers: Endgame", year: 2019, slug: "qasoskorlar-intiho-2019", poster: "https://image.tmdb.org/t/p/w500/or06FN3Dka5tukK1e9sl16pB3iy.jpg", genres: "Jangari · Drama", rating: "8.4" },
];

const genres = ["Jangari", "Drama", "Komediya", "Fantastika", "Sarguzasht", "Triller", "Animatsiya", "Hujjatli"];

function FilmCard({ film }: { film: (typeof films)[number] }) {
  return (
    <a href={`/filmlar/${film.slug}`} className="group min-w-0">
      <div className="poster-card relative aspect-[2/3] overflow-hidden rounded-xl bg-[#171522] ring-1 ring-white/[.07]">
        <img src={film.poster} alt={film.original + " afishasi"} loading="lazy" className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.055]" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-transparent to-black/20 opacity-80" />
        <span className="absolute left-3 top-3 rounded-md border border-white/15 bg-black/40 px-2 py-1 text-[10px] font-semibold tracking-[.16em] text-white/85 backdrop-blur">KINOHUB</span>
        <span className="absolute bottom-3 right-3 rounded-md bg-black/55 px-2 py-1 text-xs font-semibold text-amber-200 backdrop-blur">★ {film.rating}</span>
      </div>
      <div className="pt-3">
        <h3 className="line-clamp-1 text-sm font-semibold text-white transition group-hover:text-violet-300">{film.title}</h3>
        <p className="mt-1 text-xs text-zinc-500">{film.year} <span className="px-1 text-zinc-700">·</span> {film.genres}</p>
      </div>
    </a>
  );
}

export default function HomePage() {
  return (
    <main className="min-h-screen overflow-hidden bg-[#09080f] text-white">
      <header className="sticky top-0 z-40 border-b border-white/[.07] bg-[#09080f]/90 backdrop-blur-xl">
        <div className="mx-auto flex h-[72px] max-w-[1440px] items-center justify-between px-5 sm:px-8 lg:px-12">
          <a href="/" className="flex items-center gap-2.5 text-xl font-black tracking-[-.07em]"><span className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-violet-300 to-violet-700 text-lg text-[#160d27] shadow-lg shadow-violet-900/30">K</span>Kino<span className="text-violet-300">Hub</span></a>
          <nav className="hidden items-center gap-8 text-[13px] font-medium text-zinc-400 md:flex"><a className="text-white" href="/">Bosh sahifa</a><a className="transition hover:text-white" href="#filmlar">Filmlar</a><a className="transition hover:text-white" href="#janrlar">Janrlar</a><a className="transition hover:text-white" href="/qasoskorlar">Kolleksiyalar</a></nav>
          <div className="flex items-center gap-3">
            <form action="/qidiruv" className="hidden items-center gap-2 rounded-full border border-white/10 bg-white/[.04] px-3 py-2 sm:flex"><span className="text-zinc-500">⌕</span><input name="q" placeholder="Kino qidirish..." className="w-32 bg-transparent text-xs text-white outline-none placeholder:text-zinc-600 lg:w-44" /></form>
            <a href="/profil" className="grid h-9 w-9 place-items-center rounded-full border border-white/10 bg-white/[.05] text-sm text-zinc-300 transition hover:border-violet-400/50 hover:text-white" aria-label="Profil">♙</a>
          </div>
        </div>
      </header>

      <section className="relative isolate min-h-[570px] overflow-hidden border-b border-white/[.06] sm:min-h-[640px]">
        <div className="absolute inset-0 -z-20 bg-[url('https://image.tmdb.org/t/p/original/7RyHsO4yDXtBv1zUU3mTpHeQ0d5.jpg')] bg-cover bg-[center_28%]" />
        <div className="absolute inset-0 -z-10 bg-[linear-gradient(90deg,#09080f_0%,rgba(9,8,15,.94)_27%,rgba(9,8,15,.58)_62%,rgba(9,8,15,.24)_100%),linear-gradient(0deg,#09080f_0%,transparent_42%,rgba(9,8,15,.25)_100%)]" />
        <div className="mx-auto flex min-h-[570px] max-w-[1440px] items-center px-5 py-20 sm:min-h-[640px] sm:px-8 lg:px-12">
          <div className="max-w-[610px]">
            <div className="mb-6 flex items-center gap-2 text-[10px] font-bold tracking-[.28em] text-violet-300"><span className="h-1.5 w-1.5 rounded-full bg-violet-300 shadow-[0_0_12px_#c4b5fd]" /> KINOHUB MAXSUS KOLLEKSIYASI</div>
            <p className="mb-3 text-xs font-semibold tracking-[.24em] text-white/60">MARVEL STUDIOS · 2019</p>
            <h1 className="text-5xl font-black leading-[.98] tracking-[-.065em] sm:text-7xl lg:text-[86px]">Qasoskorlar:<br/><span className="bg-gradient-to-r from-violet-200 via-white to-violet-400 bg-clip-text text-transparent">Intiho.</span></h1>
            <p className="mt-6 max-w-[450px] text-sm leading-7 text-zinc-300 sm:text-base">Koinot taqdiri hal bo‘ladigan yakuniy jang. Qasoskorlar dostonining to‘rt filmini bir joyda kashf eting.</p>
            <div className="mt-6 flex flex-wrap items-center gap-3 text-xs text-zinc-300"><span>2012—2019</span><span className="text-zinc-600">•</span><span>4 ta film</span><span className="rounded border border-white/20 px-2 py-1 text-[9px] font-bold tracking-wider">MARVEL</span></div>
            <div className="mt-9 flex flex-wrap gap-3"><a href="/qasoskorlar" className="rounded-lg bg-violet-300 px-5 py-3.5 text-xs font-extrabold text-[#170e28] shadow-xl shadow-violet-950/30 transition hover:-translate-y-0.5 hover:bg-violet-200">▶ <span className="ml-2">Kolleksiyani ko‘rish</span></a><a href="/filmlar/qasoskorlar-intiho-2019" className="rounded-lg border border-white/20 bg-white/[.06] px-5 py-3.5 text-xs font-bold text-white backdrop-blur transition hover:bg-white/10">Batafsil ma’lumot</a></div>
          </div>
        </div>
        <div className="absolute bottom-7 right-8 hidden text-[9px] font-semibold tracking-[.3em] text-white/45 [writing-mode:vertical-rl] md:block">MARVEL CINEMATIC UNIVERSE</div>
      </section>

      <section id="filmlar" className="mx-auto max-w-[1440px] px-5 py-14 sm:px-8 lg:px-12 lg:py-20">
        <div className="mb-7 flex items-end justify-between gap-4"><div><p className="mb-2 text-[10px] font-bold tracking-[.28em] text-violet-300">MARVEL KINO OLAMI</p><h2 className="text-2xl font-bold tracking-tight sm:text-3xl">Qasoskorlar dostoni</h2><p className="mt-2 text-xs text-zinc-500">To‘rt qism. Bitta buyuk hikoya.</p></div><a href="/qasoskorlar" className="shrink-0 text-xs font-semibold text-violet-300 transition hover:text-white">Barchasi <span className="ml-1">↗</span></a></div>
        <div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-4 sm:gap-5 lg:gap-7">{films.map(film => <FilmCard key={film.slug} film={film} />)}</div>
      </section>

      <section id="janrlar" className="mx-auto max-w-[1440px] px-5 pb-16 sm:px-8 lg:px-12">
        <div className="mb-5"><p className="mb-2 text-[10px] font-bold tracking-[.28em] text-violet-300">KAYFIYATINGIZGA MOS</p><h2 className="text-2xl font-bold tracking-tight">Janrlar bo‘yicha</h2></div>
        <div className="flex flex-wrap gap-2.5">{genres.map((genre, i) => <a key={genre} href={`/janrlar/${encodeURIComponent(genre.toLowerCase())}`} className="rounded-full border border-white/10 bg-white/[.035] px-4 py-2.5 text-xs font-medium text-zinc-300 transition hover:border-violet-400/50 hover:bg-violet-400/10 hover:text-white">{genre}<span className="ml-2 text-violet-300">↗</span></a>)}</div>
      </section>

      <section className="mx-5 mb-14 rounded-2xl border border-violet-300/15 bg-[radial-gradient(ellipse_at_85%_50%,rgba(139,92,246,.2),transparent_45%),linear-gradient(120deg,#171225,#100e18)] p-6 sm:mx-8 sm:p-10 lg:mx-auto lg:max-w-[1344px] lg:p-12">
        <p className="mb-3 text-[10px] font-bold tracking-[.28em] text-violet-300">KINOHUB TAJRIBASI</p><div className="flex flex-col justify-between gap-6 md:flex-row md:items-end"><div><h2 className="text-3xl font-black tracking-[-.05em] sm:text-4xl">Katta hikoyalar.<br/>Haqiqiy kino muhiti.</h2><p className="mt-4 max-w-lg text-sm leading-6 text-zinc-400">KinoHub katalogi litsenziyalangan kontentlar bilan bosqichma-bosqich kengayadi. Har bir film sahifasida tomosha holati aniq ko‘rsatiladi.</p></div><a href="/qasoskorlar" className="w-fit rounded-lg border border-violet-300/40 px-5 py-3 text-xs font-bold text-violet-200 transition hover:bg-violet-300 hover:text-[#170e28]">Kolleksiyaga o‘tish ↗</a></div>
      </section>

      <footer className="border-t border-white/[.07]"><div className="mx-auto flex max-w-[1440px] flex-col gap-4 px-5 py-8 text-xs text-zinc-500 sm:flex-row sm:items-center sm:justify-between sm:px-8 lg:px-12"><a href="/" className="text-lg font-black tracking-[-.07em] text-white">Kino<span className="text-violet-300">Hub</span></a><p>© 2026 KinoHub. Barcha huquqlar himoyalangan.</p><p>Hikoyalar bir joyda.</p></div></footer>
    </main>
  );
}
