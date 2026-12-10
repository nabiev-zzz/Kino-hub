"use client";

import { useCallback, useEffect, useState } from "react";
import type { FormEvent } from "react";
import styles from "./admin.module.css";

type Movie = {
  id: string; titleUz: string; titleRu?: string | null; titleEn?: string | null;
  slug: string; synopsisUz: string; type: "MOVIE" | "SERIES"; status: string;
  releaseYear?: number | null; durationMinutes?: number | null; featured?: boolean;
};
type ApiResult = { items?: Movie[]; pagination?: { total: number; page: number; pages: number }; error?: string };

const emptyForm = { titleUz: "", titleRu: "", titleEn: "", slug: "", synopsisUz: "", type: "MOVIE", releaseYear: "", durationMinutes: "" };

export default function AdminPage() {
  const [loggedIn, setLoggedIn] = useState(false);
  const [key, setKey] = useState("");
  const [movies, setMovies] = useState<Movie[]>([]);
  const [total, setTotal] = useState(0);
  const [filter, setFilter] = useState("ALL");
  const [query, setQuery] = useState("");
  const [form, setForm] = useState(emptyForm);
  const [editing, setEditing] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");

  const request = useCallback(async (path: string, init?: RequestInit) => {
    const response = await fetch(`/api/admin/${path}`, { ...init, headers: { "content-type": "application/json", ...(init?.headers ?? {}) }, cache: "no-store" });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(data.error ?? `Xatolik: ${response.status}`);
    return data;
  }, []);

  const load = useCallback(async () => {
    try {
      const status = filter === "ALL" ? "" : `&status=${filter}`;
      const data = await request(`movies?page=1&limit=100${status}`) as ApiResult;
      setMovies(data.items ?? []);
      setTotal(data.pagination?.total ?? 0);
      setLoggedIn(true);
      setError("");
    } catch (e) {
      const message = e instanceof Error ? e.message : "Yuklashda xatolik";
      if (message.includes("login") || message.includes("401")) setLoggedIn(false);
      setError(message);
    }
  }, [filter, request]);

  useEffect(() => { if (loggedIn) void load(); }, [loggedIn, load]);

  async function login(event: FormEvent) {
    event.preventDefault(); setBusy(true); setError("");
    try {
      await request("session", { method: "POST", body: JSON.stringify({ key }) });
      setKey(""); setLoggedIn(true); setNotice("Xush kelibsiz. Admin panel ochildi.");
    } catch (e) { setError(e instanceof Error ? e.message : "Kirish amalga oshmadi"); }
    finally { setBusy(false); }
  }

  async function logout() {
    await fetch("/api/admin/session", { method: "DELETE" });
    setLoggedIn(false); setMovies([]); setNotice("Tizimdan chiqdingiz.");
  }

  function startCreate() { setEditing(null); setForm(emptyForm); setShowForm(true); setError(""); }
  function startEdit(movie: Movie) {
    setEditing(movie.id);
    setForm({ titleUz: movie.titleUz, titleRu: movie.titleRu ?? "", titleEn: movie.titleEn ?? "", slug: movie.slug, synopsisUz: movie.synopsisUz, type: movie.type, releaseYear: movie.releaseYear?.toString() ?? "", durationMinutes: movie.durationMinutes?.toString() ?? "" });
    setShowForm(true); setError("");
  }

  async function save(event: FormEvent) {
    event.preventDefault(); setBusy(true); setError(""); setNotice("");
    const payload = { ...form, releaseYear: form.releaseYear ? Number(form.releaseYear) : null, durationMinutes: form.durationMinutes ? Number(form.durationMinutes) : null };
    try {
      await request(editing ? `movies/${editing}` : "movies", { method: editing ? "PATCH" : "POST", body: JSON.stringify(payload) });
      setShowForm(false); setForm(emptyForm); setNotice(editing ? "Kontent yangilandi." : "Yangi kontent qoralama sifatida saqlandi."); await load();
    } catch (e) { setError(e instanceof Error ? e.message : "Saqlashda xatolik"); }
    finally { setBusy(false); }
  }

  async function action(id: string, kind: "publish" | "archive") {
    if (!window.confirm(kind === "publish" ? "Kontentni ommaga nashr qilamizmi?" : "Kontentni arxivlaymizmi?")) return;
    setBusy(true); setError("");
    try { await request(`movies/${id}/${kind}`, { method: "POST" }); setNotice(kind === "publish" ? "Kontent nashr qilindi." : "Kontent arxivlandi."); await load(); }
    catch (e) { setError(e instanceof Error ? e.message : "Amal bajarilmadi"); }
    finally { setBusy(false); }
  }

  const visible = movies.filter(movie => [movie.titleUz, movie.titleRu ?? "", movie.titleEn ?? "", movie.slug].join(" ").toLowerCase().includes(query.toLowerCase()));

  if (!loggedIn) return <main className={styles.loginPage}>
    <div className={styles.loginGlow} />
    <form className={styles.loginCard} onSubmit={login}>
      <a className={styles.brand} href="/">K<span>H</span><small>KinoHub</small></a>
      <div className={styles.eyebrow}>SECURE WORKSPACE · 01</div>
      <h1>Admin panelga<br /><span>xush kelibsiz.</span></h1>
      <p>KinoHub kontent boshqaruv markazi. Davom etish uchun maxfiy administrator kalitini kiriting.</p>
      <label className={styles.label} htmlFor="admin-key">ADMIN ACCESS KEY</label>
      <input id="admin-key" className={styles.input} type="password" autoComplete="current-password" value={key} onChange={e => setKey(e.target.value)} placeholder="Maxfiy kalit" required />
      {error && <div className={styles.error}>{error}</div>}
      <button className={styles.primary} disabled={busy}>{busy ? "Tekshirilmoqda…" : "Xavfsiz kirish ↗"}</button>
      <a className={styles.backLink} href="/">← Asosiy saytga qaytish</a>
      <div className={styles.securityNote}>◈ Shifrlangan sessiya · 8 soatlik kirish</div>
    </form>
  </main>;

  return <main className={styles.dashboard}>
    <aside className={styles.sidebar}>
      <a className={styles.brand} href="/">K<span>H</span><small>KinoHub</small></a>
      <div className={styles.sideLabel}>WORKSPACE</div>
      <a className={styles.sideActive} href="/admin">▦ <span>Umumiy ko‘rinish</span></a>
      <a className={styles.sideLink} href="#library">▤ <span>Katalog</span></a>
      <div className={styles.sideLabel}>MANAGEMENT</div>
      <a className={styles.sideLink} href="#library">◫ <span>Filmlar va seriallar</span></a>
      <a className={styles.sideLink} href="#library">◇ <span>Janrlar</span></a>
      <div className={styles.sideBottom}><div className={styles.avatar}>KH</div><div><strong>KinoHub Admin</strong><small>Super administrator</small></div><button onClick={logout} aria-label="Chiqish">↗</button></div>
    </aside>
    <section className={styles.main}>
      <header className={styles.topbar}><div><span className={styles.breadcrumb}>Workspace /</span> Overview</div><div className={styles.topActions}><span className={styles.live}><i /> Tizim faol</span><a href="/" className={styles.viewSite}>Saytni ko‘r ↗</a></div></header>
      <div className={styles.content}>
        <div className={styles.welcome}><div><div className={styles.eyebrow}>WEDNESDAY · KINOHUB CONTROL CENTER</div><h1>Boshqaruv <span>markazi.</span></h1><p>Kontentingiz, katalogingiz va platforma holatini bir joydan boshqaring.</p></div><button className={styles.primary} onClick={startCreate}>＋ Yangi kontent</button></div>
        {notice && <div className={styles.notice}>{notice}<button onClick={() => setNotice("")}>×</button></div>}
        {error && <div className={styles.error}>{error}<button onClick={() => setError("")}>×</button></div>}
        <div className={styles.stats}>
          <article className={styles.statCard}><span>JAMI KONTENT</span><strong>{total}</strong><small>Film va seriallar</small><b>▤</b></article>
          <article className={styles.statCard}><span>NASHR QILINGAN</span><strong>{movies.filter(m => m.status === "PUBLISHED").length}</strong><small>Ommaviy katalogda</small><b>◉</b></article>
          <article className={styles.statCard}><span>QORALAMALAR</span><strong>{movies.filter(m => m.status === "DRAFT").length}</strong><small>Tayyorlanmoqda</small><b>✎</b></article>
          <article className={styles.statCard}><span>ARXIV</span><strong>{movies.filter(m => m.status === "ARCHIVED").length}</strong><small>Faol bo‘lmagan</small><b>◷</b></article>
        </div>
        <section className={styles.library} id="library">
          <div className={styles.libraryHead}><div><div className={styles.eyebrow}>CONTENT OPERATIONS</div><h2>Katalog kutubxonasi</h2><p>Barcha filmlar va seriallarni boshqaring.</p></div><button className={styles.outline} onClick={() => void load()}>↻ Yangilash</button></div>
          <div className={styles.toolbar}><div className={styles.search}>⌕ <input value={query} onChange={e => setQuery(e.target.value)} placeholder="Nom yoki slug bo‘yicha qidirish…" /></div><div className={styles.filters}>{["ALL","PUBLISHED","DRAFT","ARCHIVED"].map(status => <button key={status} className={filter === status ? styles.filterActive : ""} onClick={() => setFilter(status)}>{status === "ALL" ? "Barchasi" : status === "PUBLISHED" ? "Nashr qilingan" : status === "DRAFT" ? "Qoralama" : "Arxiv"}</button>)}</div></div>
          <div className={styles.tableWrap}><table><thead><tr><th>KONTENT</th><th>TURI</th><th>YIL</th><th>HOLATI</th><th>AMALLAR</th></tr></thead><tbody>
            {visible.map(movie => <tr key={movie.id}><td><div className={styles.movieTitle}><div className={styles.poster}>{movie.type === "SERIES" ? "▤" : "▶"}</div><div><strong>{movie.titleUz}</strong><small>/{movie.slug}</small></div></div></td><td>{movie.type === "SERIES" ? "Serial" : "Film"}</td><td>{movie.releaseYear ?? "—"}</td><td><span className={movie.status === "PUBLISHED" ? styles.published : movie.status === "DRAFT" ? styles.draft : styles.archived}>{movie.status === "PUBLISHED" ? "Nashr qilingan" : movie.status === "DRAFT" ? "Qoralama" : "Arxiv"}</span></td><td><div className={styles.rowActions}><button onClick={() => startEdit(movie)}>Tahrirlash</button>{movie.status === "DRAFT" && <button onClick={() => void action(movie.id,"publish")} disabled={busy}>Nashr</button>}{movie.status !== "ARCHIVED" && <button className={styles.archiveAction} onClick={() => void action(movie.id,"archive")} disabled={busy}>Arxiv</button>}</div></td></tr>)}
            {visible.length === 0 && <tr><td colSpan={5} className={styles.empty}>Hozircha kontent topilmadi. Birinchi film yoki serialni qo‘shing.</td></tr>}
          </tbody></table></div>
          <div className={styles.tableFoot}>Ko‘rsatilmoqda: {visible.length} ta kontent <span>Ma’lumotlar xavfsiz API orqali olinadi</span></div>
        </section>
        <footer className={styles.footer}>KinoHub Control Center <span>Secure workspace · Built for stories</span></footer>
      </div>
    </section>
    {showForm && <div className={styles.modalBackdrop} onMouseDown={e => { if (e.target === e.currentTarget) setShowForm(false); }}><form className={styles.modal} onSubmit={save}>
      <div className={styles.modalHead}><div><div className={styles.eyebrow}>CONTENT STUDIO</div><h2>{editing ? "Kontentni tahrirlash" : "Yangi kontent yaratish"}</h2></div><button type="button" onClick={() => setShowForm(false)}>×</button></div>
      <div className={styles.formGrid}>
        <label>O‘zbekcha nom *<input required value={form.titleUz} onChange={e => setForm({...form,titleUz:e.target.value})} /></label>
        <label>Slug *<input required pattern="[a-z0-9]+(-[a-z0-9]+)*" placeholder="film-nomi" value={form.slug} onChange={e => setForm({...form,slug:e.target.value})} /></label>
        <label>Ruscha nom<input value={form.titleRu} onChange={e => setForm({...form,titleRu:e.target.value})} /></label>
        <label>Inglizcha nom<input value={form.titleEn} onChange={e => setForm({...form,titleEn:e.target.value})} /></label>
        <label>Kontent turi<select value={form.type} onChange={e => setForm({...form,type:e.target.value})}><option value="MOVIE">Film</option><option value="SERIES">Serial</option></select></label>
        <label>Chiqqan yili<input type="number" min="1" max="2100" value={form.releaseYear} onChange={e => setForm({...form,releaseYear:e.target.value})} /></label>
        <label>Davomiyligi (daqiqa)<input type="number" min="1" max="1000" value={form.durationMinutes} onChange={e => setForm({...form,durationMinutes:e.target.value})} /></label>
        <label className={styles.fullField}>O‘zbekcha tavsif *<textarea required rows={4} value={form.synopsisUz} onChange={e => setForm({...form,synopsisUz:e.target.value})} /></label>
      </div>
      <div className={styles.formHint}>Yangi kontent xavfsizlik uchun avval qoralama sifatida saqlanadi. Poster va media boshqaruvi keyingi modulda ulanadi.</div>
      {error && <div className={styles.error}>{error}</div>}
      <div className={styles.modalActions}><button type="button" className={styles.outline} onClick={() => setShowForm(false)}>Bekor qilish</button><button className={styles.primary} disabled={busy}>{busy ? "Saqlanmoqda…" : "Qoralama saqlash ↗"}</button></div>
    </form></div>}
  </main>;
}
