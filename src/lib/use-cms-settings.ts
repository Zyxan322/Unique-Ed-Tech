import { useEffect, useState } from "react";
import { defaultSiteSettings } from "./cms-content";

export type SiteLink = { label: string; href: string };
export type SiteNavigationItem = SiteLink & { children?: SiteLink[] };
export type SiteSettings = {
  header?: {
    logo?: string;
    applyLabel?: string;
    applyHref?: string;
    navigation?: SiteNavigationItem[];
  };
  footer?: {
    eyebrow?: string;
    heading?: string;
    description?: string;
    applyLabel?: string;
    applyHref?: string;
    contactLabel?: string;
    contactHref?: string;
    schoolName?: string;
    schoolDescription?: string;
    linkGroups?: Array<{ heading: string; links: SiteLink[] }>;
    address?: string;
    phone?: string;
    phoneHref?: string;
    email?: string;
    copyright?: string;
    headOfficeLabel?: string;
    headOfficeHref?: string;
    whatsappLabel?: string;
    whatsappNumber?: string;
    socialLinks?: SiteLink[];
  };
  popup?: {
    enabled?: boolean;
    image?: string;
    href?: string;
    alt?: string;
    delayMilliseconds?: number;
    frequency?: string;
  };
  contact?: {
    phone?: string;
    phoneHref?: string;
    email?: string;
    whatsappNumber?: string;
    address?: string;
  };
};

const initialSettings = defaultSiteSettings as SiteSettings;

export function useCmsSettings() {
  const [settings, setSettings] = useState<SiteSettings>(initialSettings);

  useEffect(() => {
    let active = true;
    fetch("/api/cms/public/settings", { cache: "no-store" })
      .then(async (response) => {
        if (!response.ok) throw new Error(`Settings request failed (${response.status})`);
        return await response.json() as SiteSettings;
      })
      .then((value) => {
        if (active && value && typeof value === "object") setSettings(value);
      })
      .catch((error: unknown) => {
        if (active) console.error("Could not load published website settings.", error);
      });
    return () => { active = false; };
  }, []);

  return settings;
}
