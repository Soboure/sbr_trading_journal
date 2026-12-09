/**
 * Page d'accueil publique ("/") : présente le produit et propose l'inscription.
 * Chaque section est un composant dans components/landing/ — on assemble ici.
 * Seule donnée dynamique : savoir si le visiteur est déjà connecté (pour adapter les boutons).
 */
import { auth } from "@/auth";
import { Faq } from "@/components/landing/faq";
import { Features } from "@/components/landing/features";
import { LandingFooter } from "@/components/landing/footer";
import { Hero } from "@/components/landing/hero";
import { LandingNavbar } from "@/components/landing/navbar";
import { SignupSection } from "@/components/landing/signup-section";
import { Steps } from "@/components/landing/steps";

export default async function Home() {
  const isLoggedIn = Boolean((await auth())?.user);

  return (
    <>
      <LandingNavbar isLoggedIn={isLoggedIn} />
      <main className="bg-black">
        <Hero isLoggedIn={isLoggedIn} />
        <Features />
        <Steps />
        <Faq />
        {/* Inutile de proposer l'inscription à quelqu'un qui est déjà connecté */}
        {!isLoggedIn && <SignupSection />}
      </main>
      <LandingFooter />
    </>
  );
}
