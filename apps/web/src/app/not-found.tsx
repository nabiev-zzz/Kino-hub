import Link from "next/link";

export default function NotFound() {
  return <main style={{ minHeight: "70vh", display: "grid", placeContent: "center", textAlign: "center", padding: 24 }}>
    <p style={{ color: "#a78bfa", letterSpacing: 3 }}>404</p>
    <h1>Sahifa topilmadi</h1>
    <p>Bu sahifa mavjud emas yoki ko‘chirilgan.</p>
    <Link href="/">Bosh sahifaga qaytish</Link>
  </main>;
}
