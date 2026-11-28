import Link from "next/link";

export default function NotFound() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-stone-950 px-6 text-center text-stone-100">
      <p className="text-xs tracking-[0.2em] text-amber-400 uppercase">
       AI Content Studio
      </p>
      <h1 className="mt-3 text-4xl font-semibold">404</h1>
      <p className="mt-2 max-w-md text-sm text-stone-300">
        Tražena stranica ne postoji ili je adresa promijenjena.
      </p>
      <Link
        href="/"
        className="mt-6 rounded-md bg-amber-500 px-4 py-2 text-sm font-medium text-stone-950 hover:bg-amber-400"
      >
        Nazad na studio
      </Link>
    </main>
  );
}
