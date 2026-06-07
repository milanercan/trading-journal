import Link from "next/link";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <main className="relative flex flex-1 flex-col items-center justify-center px-4 py-12">
      <div
        aria-hidden
        className="bg-success/5 pointer-events-none absolute inset-x-0 top-[-25%] -z-10 mx-auto h-[520px] max-w-3xl rounded-full blur-3xl"
      />
      <Link
        href="/"
        className="text-muted-foreground hover:text-foreground mb-8 inline-flex items-center gap-2 text-sm font-medium transition-colors"
      >
        <span className="bg-success size-1.5 rounded-full" />
        Trading Journal
      </Link>
      <div className="w-full max-w-sm">{children}</div>
    </main>
  );
}
