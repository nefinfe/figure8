import Link from "next/link";
import { SectionTitle, CurrencyToggle } from "@/components/primitives";
import { getSessionUser } from "@/lib/auth";
import { getSettings } from "@/lib/settings";
import { prisma } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function ProfilePage() {
  const session = await getSessionUser().catch(() => null);

  const [orderCount, favoriteCount] = session
    ? await Promise.all([
        prisma.order.count({ where: { userId: session.id } }).catch(() => 0),
        prisma.favorite.count({ where: { userId: session.id } }).catch(() => 0),
      ])
    : [0, 0];

  const settings = await getSettings().catch(() => null);

  return (
    <div className="px-4">
      <SectionTitle code="03 / ME" title="Я" right={<CurrencyToggle />} />

      <div className="py-4">
        {session ? (
          <div className="border border-line p-4">
            <div className="label-mono">TELEGRAM</div>
            <div className="font-display text-2xl mt-1">
              {[session.firstName, session.lastName].filter(Boolean).join(" ") || "—"}
            </div>
            {session.tgUsername && (
              <div className="font-mono text-[12px] text-muted">@{session.tgUsername}</div>
            )}
            {session.phone && (
              <div className="font-mono text-[12px] text-muted mt-1">{session.phone}</div>
            )}
            {session.isAdmin && (
              <div className="mt-3 inline-block bg-accent text-bg font-mono text-[10px] tracking-widest2 uppercase px-2 py-1 font-bold">
                ADMIN
              </div>
            )}
          </div>
        ) : (
          <div className="border border-line p-4 font-mono text-[12px] text-muted">
            Откройте приложение через Telegram, чтобы войти в аккаунт.
          </div>
        )}
      </div>

      <ul className="border-y border-line divide-y divide-line">
        <ProfileLink href="/orders" code="04" label="Заказы" right={String(orderCount)} />
        <ProfileLink href="/wishlist" code="05" label="Избранное" right={String(favoriteCount)} />
        <ProfileLink href="/contacts" code="06" label="Контакты" right="→" />
        {session?.isAdmin && (
          <ProfileLink href="/admin" code="A0" label="Админ-панель" right="→" accent />
        )}
      </ul>

      {settings?.termsText && (
        <div className="py-6">
          <div className="label-mono mb-2">Условия</div>
          <p className="font-mono text-[12px] text-muted whitespace-pre-line leading-relaxed">
            {settings.termsText}
          </p>
        </div>
      )}
    </div>
  );
}

function ProfileLink({
  href,
  code,
  label,
  right,
  accent,
}: {
  href: string;
  code: string;
  label: string;
  right?: string;
  accent?: boolean;
}) {
  return (
    <li>
      <Link
        href={href}
        className={`flex items-center justify-between py-3 ${
          accent ? "text-accent" : ""
        }`}
      >
        <div className="flex items-baseline gap-3">
          <span className="font-mono text-[10px] tracking-widest2 text-muted">{code}</span>
          <span className="font-display text-2xl uppercase">{label}</span>
        </div>
        <span className="font-mono text-[11px] text-muted tracking-widest2">{right}</span>
      </Link>
    </li>
  );
}
