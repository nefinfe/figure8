import { SectionTitle } from "@/components/primitives";
import { TgBackButton } from "@/components/TgBackButton";
import { getSettings } from "@/lib/settings";

export const dynamic = "force-dynamic";

export default async function ContactsPage() {
  const s = await getSettings().catch(() => null);
  return (
    <div className="px-4 pb-8">
      <TgBackButton />
      <SectionTitle code="06 / CONTACTS" title="КОНТАКТЫ" />
      <div className="py-6 space-y-4">
        <div>
          <div className="label-mono mb-2">Связь</div>
          <p className="font-mono text-sm whitespace-pre-line leading-relaxed">
            {s?.contactsText ?? "Telegram: @vosem_store"}
          </p>
        </div>
        <div>
          <div className="label-mono mb-2">Условия</div>
          <p className="font-mono text-sm text-fg/90 whitespace-pre-line leading-relaxed">
            {s?.termsText ??
              "Все товары привозятся под заказ. Срок доставки 2-4 недели. Оплата через Kaspi после согласования. Возврат и обмен — только по согласованию."}
          </p>
        </div>
        <div className="border border-line p-4 mt-6">
          <div className="font-display text-3xl">VOSEM // ВОСЕМЬ</div>
          <div className="font-mono text-[10px] tracking-widest2 text-muted mt-1">
            V8 // KZ // SK8 / ARCHIVE / STREETWEAR
          </div>
        </div>
      </div>
    </div>
  );
}
