/** Section d'inscription (fond noir) : le vrai formulaire, directement sur la page d'accueil. */
import Link from "next/link";
import { RegisterForm } from "@/components/auth/register-form";

export function SignupSection() {
  return (
    <section id="inscription" className="bg-black py-20 text-white sm:py-28">
      <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 sm:px-6 lg:grid-cols-2 lg:gap-16 lg:px-8">
        <div>
          <h2 className="font-heading text-5xl font-extrabold leading-[1] tracking-[-0.03em] sm:text-6xl">
            Votre prochain trade mérite d&apos;être analysé.
          </h2>
          <p className="mt-8 max-w-md text-xl leading-relaxed text-neutral-400">
            Créez votre journal gratuit et enregistrez votre premier trade en moins de deux minutes.
          </p>
        </div>

        <div className="w-full rounded-[2rem] bg-white p-7 text-neutral-950 sm:p-10">
          <h3 className="font-heading text-3xl font-extrabold tracking-tight">Créer mon compte</h3>
          <div className="mt-8">
            <RegisterForm variant="landing" />
          </div>
          <p className="mt-6 text-center text-neutral-500">
            Déjà inscrit ?{" "}
            <Link href="/login" className="font-semibold text-black underline">
              Se connecter
            </Link>
          </p>
        </div>
      </div>
    </section>
  );
}
