import Link from "next/link";
import { getSessionUser } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getSessionUser().catch(() => null);
  if (!session || !session.isAdmin) {
    return (
      <div className="px-4 py-20 text-center">
        <div className="font-display text-5xl text-danger">403</div>
        <div className="font-display text-2xl mt-2">ДОСТУП ЗАПРЕЩЁН</div>
        <div className="font-mono text-[11px] text-muted tracking-widest2 mt-2">
          ADMIN ONLY
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="border-b border-line bg-bg/95 backdrop-blur">
        <div className="px-4 py-3 flex items-center justify-between">
          <div>
            <div className="label-mono">ADMIN PANEL</div>
            <div className="font-display text-xl">VOSEM // КОНСОЛЬ</div>
          </div>
          <Link href="/" className="font-mono text-[10px] tracking-widest2 text-muted">
            ← ВЫХОД
          </Link>
        </div>
        <nav className="grid grid-cols-4 border-t border-line">
          <NavItem href="/admin" label="DASH" />
          <NavItem href="/admin/items" label="ITEMS" />
          <NavItem href="/admin/orders" label="ORDERS" />
          <NavItem href="/admin/settings" label="SETUP" />
        </nav>
      </div>
      {children}
    </div>
  );
}

function NavItem({ href, label }: { href: string; label: string }) {
  return (
    <Link
      href={href}
      className="text-center py-3 font-mono text-[10px] tracking-widest2 uppercase border-r border-line last:border-r-0 hover:bg-fg hover:text-bg"
    >
      {label}
    </Link>
  );
}
