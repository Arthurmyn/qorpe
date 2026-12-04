import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mt-8 rounded-3xl bg-white p-10 text-center">
      <p className="text-6xl font-semibold text-brand">404</p>
      <p className="mt-3 text-xl font-medium">Страница не найдена · Бет табылмады</p>
      <Link href="/" className="mt-6 inline-block rounded-xl bg-brand px-6 py-3 font-normal text-white hover:bg-brand-dark">
        Qorpe
      </Link>
    </div>
  );
}
