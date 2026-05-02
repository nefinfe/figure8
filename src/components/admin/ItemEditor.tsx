"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { BrutalistButton } from "@/components/primitives";
import { apiFetch } from "@/lib/api-client";

export type ItemEditorInitial = {
  id?: string;
  name: string;
  brand: string;
  description: string;
  conditionTag: string;
  measurements: string;
  priceKzt: number;
  etaText: string;
  status: "AVAILABLE" | "SOLD_OUT" | "HIDDEN";
  sourceUrl: string;
  tags: string[];
  categories: string[]; // slugs
  sizes: { label: string; available: boolean }[];
  photos: { url: string }[];
};

export const EMPTY_ITEM: ItemEditorInitial = {
  name: "",
  brand: "",
  description: "",
  conditionTag: "new",
  measurements: "",
  priceKzt: 0,
  etaText: "2-3 недели",
  status: "AVAILABLE",
  sourceUrl: "",
  tags: [],
  categories: ["streetwear"],
  sizes: [],
  photos: [],
};

const CATEGORY_OPTIONS = [
  { slug: "sk8", label: "SK8" },
  { slug: "archive", label: "ARCHIVE" },
  { slug: "streetwear", label: "STREETWEAR" },
];

export function ItemEditor({ initial }: { initial: ItemEditorInitial }) {
  const router = useRouter();
  const [data, setData] = useState<ItemEditorInitial>(initial);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  const isEdit = !!initial.id;

  const set = <K extends keyof ItemEditorInitial>(key: K, value: ItemEditorInitial[K]) => {
    setData((d) => ({ ...d, [key]: value }));
  };

  const toggleCategory = (slug: string) => {
    set(
      "categories",
      data.categories.includes(slug)
        ? data.categories.filter((c) => c !== slug)
        : [...data.categories, slug]
    );
  };

  const addPhoto = () => {
    const url = prompt("Ссылка на фото (URL):");
    if (!url) return;
    if (data.photos.length >= 8) return alert("Максимум 8 фото");
    set("photos", [...data.photos, { url }]);
  };

  const removePhoto = (i: number) => {
    set(
      "photos",
      data.photos.filter((_, idx) => idx !== i)
    );
  };

  const movePhoto = (i: number, dir: -1 | 1) => {
    const j = i + dir;
    if (j < 0 || j >= data.photos.length) return;
    const copy = [...data.photos];
    [copy[i], copy[j]] = [copy[j], copy[i]];
    set("photos", copy);
  };

  const addSize = () => {
    const label = prompt("Размер (S, M, L, EU 42, 10.5 и т.д.):");
    if (!label) return;
    if (data.sizes.some((s) => s.label === label)) return;
    set("sizes", [...data.sizes, { label, available: true }]);
  };

  const removeSize = (label: string) => {
    set(
      "sizes",
      data.sizes.filter((s) => s.label !== label)
    );
  };

  const toggleSizeAvail = (label: string) => {
    set(
      "sizes",
      data.sizes.map((s) => (s.label === label ? { ...s, available: !s.available } : s))
    );
  };

  const addTag = () => {
    const t = prompt("Тег:");
    if (!t) return;
    if (data.tags.includes(t)) return;
    set("tags", [...data.tags, t]);
  };

  const removeTag = (t: string) => {
    set(
      "tags",
      data.tags.filter((x) => x !== t)
    );
  };

  const submit = async () => {
    setBusy(true);
    setErr(null);
    try {
      const payload = {
        name: data.name.trim(),
        brand: data.brand.trim(),
        description: data.description || null,
        conditionTag: data.conditionTag || "new",
        measurements: data.measurements || null,
        priceKzt: Number(data.priceKzt) || 0,
        etaText: data.etaText.trim() || "2-3 недели",
        status: data.status,
        sourceUrl: data.sourceUrl || null,
        tags: data.tags,
        categories: data.categories,
        sizes: data.sizes,
        photos: data.photos,
      };
      const res = await apiFetch<{ id: string; slug: string }>(
        isEdit ? `/api/admin/items/${initial.id}` : "/api/admin/items",
        {
          method: isEdit ? "PUT" : "POST",
          body: JSON.stringify(payload),
        }
      );
      router.push("/admin/items");
      router.refresh();
      void res;
    } catch (e) {
      setErr((e as Error).message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="px-4 py-4 space-y-5">
      <div>
        <div className="label-mono">A1 / EDITOR</div>
        <div className="font-display text-3xl">
          {isEdit ? "РЕДАКТИРОВАНИЕ" : "НОВЫЙ ТОВАР"}
        </div>
      </div>

      <Field label="Название">
        <input
          value={data.name}
          onChange={(e) => set("name", e.target.value)}
          className="brutal-input"
          placeholder="Stüssy 8-Ball Tee"
        />
      </Field>

      <Field label="Бренд">
        <input
          value={data.brand}
          onChange={(e) => set("brand", e.target.value)}
          className="brutal-input"
          placeholder="Stüssy"
        />
      </Field>

      <Field label="Цена в KZT (тенге)">
        <input
          inputMode="numeric"
          value={data.priceKzt || ""}
          onChange={(e) => set("priceKzt", Number(e.target.value.replace(/\D/g, "")) || 0)}
          className="brutal-input"
          placeholder="35000"
        />
      </Field>

      <Field label="Срок доставки">
        <input
          value={data.etaText}
          onChange={(e) => set("etaText", e.target.value)}
          className="brutal-input"
          placeholder="2-3 недели"
        />
      </Field>

      <Field label="Категории">
        <div className="flex flex-wrap gap-2">
          {CATEGORY_OPTIONS.map((c) => (
            <button
              key={c.slug}
              onClick={() => toggleCategory(c.slug)}
              className={`px-3 py-2 font-mono text-[11px] uppercase tracking-widest2 border ${
                data.categories.includes(c.slug)
                  ? "border-accent bg-accent text-bg"
                  : "border-line text-fg hover:border-fg"
              }`}
            >
              {c.label}
            </button>
          ))}
        </div>
      </Field>

      <Field label="Статус">
        <div className="flex gap-2">
          {(["AVAILABLE", "SOLD_OUT", "HIDDEN"] as const).map((s) => (
            <button
              key={s}
              onClick={() => set("status", s)}
              className={`flex-1 px-3 py-2 font-mono text-[10px] uppercase tracking-widest2 border ${
                data.status === s ? "border-fg bg-fg text-bg" : "border-line"
              }`}
            >
              {s === "AVAILABLE" ? "В НАЛИЧИИ" : s === "SOLD_OUT" ? "ПРОДАНО" : "СКРЫТО"}
            </button>
          ))}
        </div>
      </Field>

      <Field label="Описание">
        <textarea
          value={data.description}
          onChange={(e) => set("description", e.target.value)}
          className="brutal-input min-h-[100px]"
        />
      </Field>

      <Field label="Замеры">
        <textarea
          value={data.measurements}
          onChange={(e) => set("measurements", e.target.value)}
          className="brutal-input min-h-[80px]"
          placeholder="Грудь: 56 см, Длина: 72 см, Плечо: 48 см"
        />
      </Field>

      <Field label="Состояние">
        <select
          value={data.conditionTag}
          onChange={(e) => set("conditionTag", e.target.value)}
          className="brutal-input"
        >
          <option value="new">новое</option>
          <option value="used">б/у</option>
          <option value="vintage">винтаж</option>
        </select>
      </Field>

      <Field label="Размеры">
        <div className="space-y-2">
          {data.sizes.map((s) => (
            <div key={s.label} className="flex items-center gap-2 border border-line p-2">
              <span className="font-mono text-sm flex-1">{s.label}</span>
              <button
                onClick={() => toggleSizeAvail(s.label)}
                className={`font-mono text-[10px] tracking-widest2 uppercase px-2 py-1 border ${
                  s.available ? "border-accent text-accent" : "border-line text-muted"
                }`}
              >
                {s.available ? "ДОСТУПЕН" : "НЕТ"}
              </button>
              <button
                onClick={() => removeSize(s.label)}
                className="font-mono text-[10px] tracking-widest2 uppercase px-2 py-1 text-danger"
              >
                УДАЛ
              </button>
            </div>
          ))}
          <button
            onClick={addSize}
            className="w-full border border-dashed border-line py-2 font-mono text-[11px] tracking-widest2 uppercase text-muted hover:border-fg hover:text-fg"
          >
            + ДОБАВИТЬ РАЗМЕР
          </button>
        </div>
      </Field>

      <Field label="Фото (URL)">
        <div className="space-y-2">
          {data.photos.map((p, i) => (
            <div key={i} className="flex items-center gap-2 border border-line p-2">
              <div className="w-12 aspect-[3/4] bg-line shrink-0">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={p.url} alt="" className="w-full h-full object-cover" />
              </div>
              <input
                value={p.url}
                onChange={(e) => {
                  const copy = [...data.photos];
                  copy[i] = { url: e.target.value };
                  set("photos", copy);
                }}
                className="brutal-input flex-1 min-w-0"
              />
              <button onClick={() => movePhoto(i, -1)} className="font-mono text-xs px-2 py-1 border border-line">
                ↑
              </button>
              <button onClick={() => movePhoto(i, 1)} className="font-mono text-xs px-2 py-1 border border-line">
                ↓
              </button>
              <button
                onClick={() => removePhoto(i)}
                className="font-mono text-[10px] tracking-widest2 uppercase px-2 py-1 text-danger"
              >
                ×
              </button>
            </div>
          ))}
          <button
            onClick={addPhoto}
            className="w-full border border-dashed border-line py-2 font-mono text-[11px] tracking-widest2 uppercase text-muted hover:border-fg hover:text-fg"
          >
            + ДОБАВИТЬ ФОТО (макс 8)
          </button>
          <p className="font-mono text-[10px] text-muted">
            Загрузите фото на любой хостинг (Telegraph, ImgBB и т.п.) и вставьте прямую ссылку.
          </p>
        </div>
      </Field>

      <Field label="Теги">
        <div className="flex flex-wrap gap-2">
          {data.tags.map((t) => (
            <span key={t} className="inline-flex items-center gap-1 border border-line px-2 py-1 font-mono text-[11px]">
              {t}
              <button onClick={() => removeTag(t)} className="text-danger">
                ×
              </button>
            </span>
          ))}
          <button
            onClick={addTag}
            className="border border-dashed border-line px-2 py-1 font-mono text-[11px] tracking-widest2 uppercase text-muted hover:border-fg"
          >
            + ТЕГ
          </button>
        </div>
      </Field>

      <Field label="Ссылка-источник (только для админа)">
        <input
          value={data.sourceUrl}
          onChange={(e) => set("sourceUrl", e.target.value)}
          className="brutal-input"
          placeholder="https://poizon.com/..."
        />
      </Field>

      {err && (
        <div className="border border-danger text-danger font-mono text-[11px] p-3">{err}</div>
      )}

      <div className="flex gap-2 sticky bottom-20 bg-bg/95 backdrop-blur py-2">
        <BrutalistButton variant="ghost" block onClick={() => router.back()}>
          ОТМЕНА
        </BrutalistButton>
        <BrutalistButton variant="accent" block size="lg" onClick={submit} disabled={busy}>
          {busy ? "СОХРАНЕНИЕ..." : isEdit ? "СОХРАНИТЬ" : "СОЗДАТЬ"}
        </BrutalistButton>
      </div>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <div className="label-mono mb-2">{label}</div>
      {children}
    </div>
  );
}
