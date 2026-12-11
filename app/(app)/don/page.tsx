/**
 * /don — page de soutien, ouverte depuis "Faire un don" dans le menu.
 *
 * Avant d'envoyer le trader vers la page de paiement SasPay, on lui explique pourquoi donner
 * (et que c'est facultatif). Le bouton "Faire un don" ouvre ensuite le lien DONATION_URL dans
 * un nouvel onglet : le paiement se fait entièrement chez SasPay, le site ne voit aucune donnée bancaire.
 */
import { requireUserId } from "@/lib/session";
import { getDonationUrl } from "@/lib/donation";
import { buttonStyles } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { HeartIcon } from "@/components/ui/icons";

export const metadata = { title: "Soutenir SBR TRADING" };

const USES = [
  "Payer l'hébergement et la base de données pour que le journal reste en ligne",
  "Ajouter de nouvelles fonctionnalités demandées par les traders",
  "Garder SBR TRADING gratuit, sans publicité et sans abonnement",
];

export default async function DonationPage() {
  await requireUserId();
  const donationUrl = getDonationUrl();

  return (
    <div className="mx-auto max-w-2xl">
      <Card className="p-6 sm:p-10">
        <div className="flex h-14 w-14 items-center justify-center rounded-full bg-neutral-100">
          <HeartIcon className="h-7 w-7 text-neutral-900" />
        </div>

        <h1 className="mt-6 text-2xl font-bold tracking-tight text-neutral-900 sm:text-3xl">
          Soutenir SBR TRADING
        </h1>

        <div className="mt-4 space-y-4 text-sm leading-relaxed text-neutral-600 sm:text-base">
          <p>
            SBR TRADING est un journal de trading <strong className="text-neutral-900">100 % gratuit</strong>,
            construit par un trader pour les traders. Si l&apos;outil t&apos;aide à mieux suivre tes trades et
            à progresser, tu peux soutenir le projet avec un don, du montant de ton choix.
          </p>
          <p className="font-medium text-neutral-900">Ton don sert à :</p>
          <ul className="space-y-2">
            {USES.map((use) => (
              <li key={use} className="flex gap-3">
                <span aria-hidden="true" className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-neutral-900" />
                <span>{use}</span>
              </li>
            ))}
          </ul>
          <p>
            Le don est <strong className="text-neutral-900">entièrement facultatif</strong> : toutes les
            fonctionnalités restent accessibles, que tu donnes ou non. Merci pour ton soutien 🙏
          </p>
        </div>

        <div className="mt-8">
          {donationUrl ? (
            <>
              <a
                href={donationUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={buttonStyles({ size: "lg", fullWidth: true })}
              >
                <HeartIcon className="h-5 w-5" />
                Faire un don
              </a>
              <p className="mt-3 text-center text-xs text-neutral-500">
                Paiement sécurisé par SasPay (Mobile Money ou carte), dans un nouvel onglet.
                SBR TRADING ne voit ni ne conserve tes informations de paiement.
              </p>
            </>
          ) : (
            <p className="rounded-xl bg-neutral-100 px-4 py-3 text-center text-sm text-neutral-500">
              Les dons seront bientôt disponibles.
            </p>
          )}
        </div>
      </Card>
    </div>
  );
}
