import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mt-8 rounded-3xl bg-white p-10 text-center">
      <p className="text-6xl font-extrabold text-brand">404</p>
      <p className="mt-3 text-xl font-bold">Страница не найдена · Бет табылмады</p>
      <Link href="/" className="mt-6 inline-block rounded-xl bg-brand px-6 py-3 font-semibold text-white hover:bg-brand-dark">
        Qorpe
      </Link>
    </div>
  );
}
