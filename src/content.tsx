import type { ReactNode } from "react";

/* ============================================================
   Иконки
   ============================================================ */
export type IconName =
  | "phone"
  | "telegram"
  | "mapPin"
  | "clock"
  | "mail"
  | "check"
  | "arrowRight"
  | "arrowUp"
  | "menu"
  | "close"
  | "noFire"
  | "droplet"
  | "shield"
  | "layers"
  | "building"
  | "home"
  | "parking"
  | "foundation"
  | "seam"
  | "star";

const S = ({ d }: { d: string }) => (
  <path
    d={d}
    fill="none"
    stroke="currentColor"
    strokeWidth={1.7}
    strokeLinecap="round"
    strokeLinejoin="round"
  />
);
const F = ({ d }: { d: string }) => <path d={d} fill="currentColor" />;

const PATHS: Partial<Record<IconName, ReactNode>> = {
  phone: (
    <S d="M5 4h3l2 5-2 1c1 2 3 4 5 5l1-2 5 2v3c0 1-1 2-2 2A16 16 0 0 1 3 6c0-1 1-2 2-2z" />
  ),

  telegram: (
    <F d="M9.78 18.65l.28-4.23 7.68-6.92c.34-.31-.07-.46-.52-.19L7.74 13.3 3.64 12c-.88-.25-.89-.86.2-1.3l15.97-6.16c.73-.33 1.43.18 1.15 1.3l-2.72 12.81c-.19.91-.74 1.13-1.5.71L12.6 16.3l-1.99 1.93c-.23.23-.42.42-.83.42z" />
  ),
  mapPin: (
    <>
      <S d="M12 21s7-6.2 7-12a7 7 0 0 0-14 0c0 5.8 7 12 7 12z" />
      <circle cx="12" cy="9" r="2.5" fill="none" stroke="currentColor" strokeWidth="1.7" />
    </>
  ),
  clock: (
    <>
      <circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" strokeWidth="1.7" />
      <S d="M12 7.5V12l3 1.8" />
    </>
  ),
  mail: (
    <>
      <rect x="3" y="5" width="18" height="14" rx="2" fill="none" stroke="currentColor" strokeWidth="1.7" />
      <S d="M4 7l8 6 8-6" />
    </>
  ),
  check: <S d="M5 12l4.5 4.5L19 7" />,
  arrowRight: <S d="M4 12h15M13 6l6 6-6 6" />,
  arrowUp: <S d="M12 19V6M6 11l6-6 6 6" />,
  menu: <S d="M4 7h16M4 12h16M4 17h16" />,
  close: <S d="M6 6l12 12M18 6L6 18" />,
  noFire: (
    <>
      <S d="M12 3c1.6 3 4 4.6 4 7.6A4 4 0 0 1 8 11c0-1.2.4-2 1-2.8" />
      <S d="M9.5 13.5a2.5 2.5 0 0 0 5 0c0-1-.6-1.9-1.5-3" />
      <S d="M5 19a7 7 0 0 1 14 0" />
      <S d="M4 4l16 16" />
    </>
  ),
  droplet: <S d="M12 3s6 6.5 6 10.5a6 6 0 0 1-12 0C6 9.5 12 3 12 3z" />,
  shield: (
    <>
      <S d="M12 3l7 3v6c0 4.2-3 7.4-7 9-4-1.6-7-4.8-7-9V6l7-3z" />
      <S d="M9 12l2 2 4-4" />
    </>
  ),
  layers: (
    <>
      <S d="M12 3l9 5-9 5-9-5 9-5z" />
      <S d="M3 13l9 5 9-5" />
    </>
  ),
  building: (
    <>
      <S d="M4 21V5a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v16" />
      <S d="M14 8h4a2 2 0 0 1 2 2v11" />
      <S d="M7 7h4M7 11h4M7 15h4M3 21h18" />
    </>
  ),
  home: (
    <>
      <S d="M4 11l8-7 8 7" />
      <S d="M6 10v10h12V10" />
      <S d="M10 20v-5h4v5" />
    </>
  ),
  parking: (
    <>
      <rect x="4" y="4" width="16" height="16" rx="3" fill="none" stroke="currentColor" strokeWidth="1.7" />
      <S d="M10 16V8h3a2.5 2.5 0 0 1 0 5h-3" />
    </>
  ),
  foundation: (
    <>
      <S d="M3 9h18v11H3z" />
      <S d="M3 9l3-5h12l3 5" />
      <S d="M9 9v11M15 9v11M3 14h18" />
    </>
  ),
  seam: (
    <>
      <S d="M7 3v18M17 3v18" />
      <S d="M7 7h4M7 12h4M7 17h4M13 7h4M13 12h4M13 17h4" />
    </>
  ),
  star: (
    <F d="M12 3l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.9 6.8 19.6l1-5.8L3.5 9.7l5.9-.9L12 3z" />
  ),
};

export function Icon({
  name,
  className = "h-6 w-6",
}: {
  name: IconName;
  className?: string;
}) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true" role="img">
      {PATHS[name]}
    </svg>
  );
}

/* ============================================================
   Контакты (замените на реальные данные)
   ============================================================ */
export const contacts = {
  companyFull: "Общество с ограниченной ответственностью «Максимус»",
  companyShort: "ООО «Максимус»",
  brand: "Ризолин 74",
  tagline: "кровля и гидроизоляция",
  since: "2005",
  inn: "7415047658 / 741501001",
  city: "Миасс, Челябинская область",
  address: "456313, Челябинская область, г. Миасс, ул. Керченская, д. 1",
  phoneLabel: "8 (3513) 59-27-68",
  phoneHref: "+73513592768",
  email: "rizolin174@mail.ru",
  hours: "Пн–Пт: 9:00–18:00 · Сб: 10:00–15:00",
};

/* Короткая навигация */
export const navLinks = [
  { id: "offer", label: "Материал" },
  { id: "contacts", label: "Контакты" },
];

/* Ключевые факты (hero) */
export const facts = ["Монтаж без огня", "Срок службы 25+ лет", "В наличии в Миассе"];

/* Что предлагаем */
export const offer: { icon: IconName; title: string; text: string }[] = [
  {
    icon: "building",
    title: "Плоская кровля",
    text: "Ремонт и устройство без демонтажа старого покрытия",
  },
  {
    icon: "home",
    title: "Навесы и козырьки",
    text: "Герметизация стыков и устранение протечек",
  },
  {
    icon: "parking",
    title: "Паркинги и гаражи",
    text: "Износостойкая гидроизоляция эксплуатируемых кровель",
  },
  {
    icon: "foundation",
    title: "Фундаменты",
    text: "Защита от грунтовых вод и капиллярной влаги",
  },
];

/* Типы материала в наличии */
export const materialTypes = [
  "РИЗОЛИН алюминий",
  "РИЗОЛИН медь",
  "РИЗОЛИН Паркинг",
  "РИЗОЛИН Пароизоляция",
];
