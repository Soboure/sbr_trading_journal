/**
 * /rules — « Mes règles » : le trader y écrit les règles qu'il se fixe après avoir
 * analysé ses erreurs, pour les relire avant chaque session.
 * Même schéma que /settings/strategies : le Server Component lit la base (filtrée par userId),
 * le Client Component <RuleManager> gère l'interactivité.
 */
import { requireUserId } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import { PageHeader } from "@/components/ui/page-header";
import { RuleManager, type RuleItem } from "@/components/rules/rule-manager";

export default async function RulesPage() {
  const userId = await requireUserId();

  const rules = await prisma.rule.findMany({
    where: { userId },
    orderBy: { createdAt: "asc" },
    select: { id: true, text: true },
  });

  const items: RuleItem[] = rules.map((r) => ({ id: r.id, text: r.text }));

  return (
    <div className="max-w-3xl space-y-6">
      <PageHeader title="Mes règles" subtitle="Les règles que je m'engage à respecter" />

      {/* ── À quoi sert cette page ── */}
      <section className="rounded-3xl border border-neutral-200 bg-white p-6 shadow-sm sm:p-8">
        <h2 className="font-heading text-lg font-bold tracking-tight text-neutral-950">
          À quoi sert cette page ?
        </h2>
        <div className="mt-3 space-y-3 text-sm leading-relaxed text-neutral-600">
          <p>
            Chaque erreur est une leçon. Quand tu relis ton journal et que tu repères une erreur que tu peux
            corriger (entrer sans confirmation, déplacer ton stop, trader sous le coup de l&apos;émotion…),
            transforme-la en <strong className="text-neutral-900">règle</strong> et écris-la ici.
          </p>
          <p>
            Au fil du temps, cette page devient ton plan de trading personnel. Relis-la{" "}
            <strong className="text-neutral-900">avant chaque session</strong> : c&apos;est ce qui t&apos;aidera à
            ne plus refaire les mêmes erreurs et à progresser.
          </p>
          <p className="text-neutral-500">
            Astuce : écris des règles courtes et claires, par exemple « Je ne prends jamais plus de 1 % de risque
            par trade » ou « J&apos;arrête de trader après 2 pertes dans la journée ».
          </p>
        </div>
      </section>

      <RuleManager rules={items} />
    </div>
  );
}
