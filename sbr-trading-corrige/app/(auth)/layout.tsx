/**
 * Layout des pages publiques d'authentification (/login et /register) :
 * une carte blanche centrée sur fond gris. Le groupe "(auth)" n'apparaît pas dans l'URL.
 */
export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <main className="flex min-h-screen items-center justify-center bg-neutral-50 px-4">
      <div className="w-full max-w-sm rounded-2xl border border-neutral-200 bg-white p-8 shadow-sm">
        {children}
      </div>
    </main>
  );
}
