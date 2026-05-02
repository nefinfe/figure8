"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useCart } from "@/components/CartProvider";
import { useTg } from "@/components/TgProvider";
import {
  BrutalistButton,
  PriceTag,
  SectionTitle,
} from "@/components/primitives";
import { apiFetch } from "@/lib/api-client";

export default function CheckoutPage() {
  const cart = useCart();
  const router = useRouter();
  const { user, haptic, webApp } = useTg();

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [comment, setComment] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (user) {
      const full = [user.firstName, user.lastName].filter(Boolean).join(" ");
      if (!name && full) setName(full);
    }
    // load saved phone/address
    try {
      const saved = JSON.parse(localStorage.getItem("vosem.checkout") || "{}");
      if (saved.phone && !phone) setPhone(saved.phone);
      if (saved.address && !address) setAddress(saved.address);
      if (saved.name && !name) setName(saved.name);
    } catch {}
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  const canSubmit =
    !busy &&
    cart.lines.length > 0 &&
    name.trim().length >= 2 &&
    phone.trim().length >= 5 &&
    address.trim().length >= 5;

  const submit = async () => {
    if (!canSubmit) {
      haptic("error");
      return;
    }
    setBusy(true);
    setError(null);
    try {
      try {
        localStorage.setItem(
          "vosem.checkout",
          JSON.stringify({ name, phone, address })
        );
      } catch {}
      const result = await apiFetch<{ shortCode: string }>("/api/orders", {
        method: "POST",
        body: JSON.stringify({
          buyerName: name,
          buyerPhone: phone,
          buyerAddress: address,
          buyerComment: comment || null,
          items: cart.lines.map((l) => ({ itemId: l.itemId, sizeLabel: l.sizeLabel ?? null })),
        }),
      });
      cart.clear();
      haptic("success");
      router.push(`/orders/${result.shortCode}?placed=1`);
    } catch (e) {
      setError((e as Error).message);
      haptic("error");
      setBusy(false);
    }
  };

  useEffect(() => {
    const mb = webApp?.MainButton;
    if (!mb) return;
    if (cart.lines.length === 0) {
      mb.hide();
      return;
    }
    mb.setParams({
      text: busy ? "ОТПРАВКА..." : "ОТПРАВИТЬ ЗАКАЗ",
      color: canSubmit ? "#ffe600" : "#1f1f1f",
      text_color: canSubmit ? "#0a0a0a" : "#7a7a7a",
      is_visible: true,
      is_active: canSubmit,
    });
    mb.onClick(submit);
    return () => {
      mb.offClick(submit);
      mb.hide();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [webApp, canSubmit, busy, cart.lines.length, name, phone, address, comment]);

  if (cart.lines.length === 0 && !busy) {
    return (
      <div className="px-4 py-20 text-center">
        <div className="font-display text-4xl text-muted">КОРЗИНА ПУСТА</div>
        <div className="font-mono text-[11px] text-muted tracking-widest2 mt-2">
          NOTHING TO CHECKOUT
        </div>
      </div>
    );
  }

  return (
    <div className="px-4 pb-8">
      <SectionTitle code="03 / CHECKOUT" title="ОФОРМЛЕНИЕ" />

      <div className="py-4 space-y-4">
        <Field label="Имя и фамилия">
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="brutal-input"
            placeholder="Иван Иванов"
          />
        </Field>
        <Field label="Телефон">
          <input
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            className="brutal-input"
            placeholder="+7 ___ ___ __ __"
            inputMode="tel"
          />
        </Field>
        <Field label="Адрес доставки до двери">
          <textarea
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            className="brutal-input min-h-[88px]"
            placeholder="Город, улица, дом, квартира, индекс"
          />
        </Field>
        <Field label="Комментарий (необязательно)">
          <textarea
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            className="brutal-input min-h-[60px]"
            placeholder="Размер, пожелания и т.д."
          />
        </Field>
      </div>

      <div className="border-y border-line py-3">
        <div className="label-mono mb-2">Состав заказа</div>
        <ul className="space-y-1">
          {cart.lines.map((l) => (
            <li key={l.itemId + (l.sizeLabel ?? "")} className="flex justify-between gap-2 font-mono text-[12px]">
              <span className="truncate">
                {l.brand} — {l.name}
                {l.sizeLabel ? ` · ${l.sizeLabel}` : ""}
              </span>
              <PriceTag priceKzt={l.priceKzt} size="sm" />
            </li>
          ))}
        </ul>
        <div className="flex justify-between items-baseline mt-3">
          <div className="label-mono">Итого</div>
          <PriceTag priceKzt={cart.totalKzt} size="lg" showAll />
        </div>
      </div>

      <div className="py-3 font-mono text-[11px] text-muted leading-relaxed">
        После отправки мы свяжемся с вами в Telegram, согласуем стоимость доставки и пришлём реквизиты Kaspi для оплаты.
      </div>

      {error && (
        <div className="border border-danger text-danger font-mono text-[11px] p-3 mb-3">
          {error}
        </div>
      )}

      <BrutalistButton
        variant="accent"
        block
        size="lg"
        disabled={!canSubmit}
        onClick={submit}
      >
        {busy ? "ОТПРАВКА..." : "ОТПРАВИТЬ ЗАКАЗ"}
      </BrutalistButton>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <div className="label-mono mb-1">{label}</div>
      {children}
    </div>
  );
}
