import { prisma } from "./db";
import type { FxRates } from "./format";

export type SettingsDTO = {
  fxKztToRub: number;
  fxKztToUsd: number;
  marqueeText: string;
  contactsText: string;
  termsText: string;
};

export async function getSettings(): Promise<SettingsDTO> {
  let s = await prisma.settings.findUnique({ where: { id: "singleton" } });
  if (!s) {
    s = await prisma.settings.create({ data: { id: "singleton" } });
  }
  return {
    fxKztToRub: s.fxKztToRub,
    fxKztToUsd: s.fxKztToUsd,
    marqueeText: s.marqueeText,
    contactsText: s.contactsText,
    termsText: s.termsText,
  };
}

export function fxFromSettings(s: SettingsDTO): FxRates {
  return { fxKztToRub: s.fxKztToRub, fxKztToUsd: s.fxKztToUsd };
}
