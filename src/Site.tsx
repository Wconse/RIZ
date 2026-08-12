import { useEffect, useRef, useState, type ReactNode } from "react";
import { Icon, contacts, type IconName } from "./content";
import { cn } from "./utils/cn";
import { EditModeProvider, EditBar, T, useEditMode } from "./edit/EditMode";
import productImage from "../public/images/product-roll.jpg";
import { submitLead } from "./lib/serverApi";

/* Локальные фото — не зависят от доступности сторонних сайтов */
const PHOTO = {
  fsa: "images/rizolin-fsa.webp",
  as: "images/rizolin-as.webp",
  parobarrier: "images/rizolin-parobarrier.webp",
};
const logoSrc = "images/rizolin-brand.jpg";

const assortment = [
  { id: "aluminum", name: "РИЗОЛИН алюминий", use: "плоская кровля, ремонт старого покрытия", note: "самоклеящийся фольгированный материал" },
  { id: "copper", name: "РИЗОЛИН медь", use: "кровля с повышенным ресурсом", note: "медная фольга, защита от УФ" },
  { id: "parking", name: "РИЗОЛИН Паркинг", use: "паркинги, гаражи, эксплуатируемые кровли", note: "для поверхностей с нагрузкой" },
  { id: "vapor", name: "РИЗОЛИН Пароизоляция", use: "защита утеплителя и конструкций", note: "для пара и конденсата" },
];

const advantages: { id: string; icon: IconName; title: string; text: string }[] = [
  { id: "nofire", icon: "noFire", title: "Без горелки", text: "клеится без открытого огня" },
  { id: "years", icon: "shield", title: "25+ лет", text: "срок службы на поверхности" },
  { id: "water", icon: "droplet", title: "Гидроизоляция", text: "для кровли, стыков и оснований" },
  { id: "rolls", icon: "layers", title: "В рулонах", text: "удобно хранить и монтировать" },
];

const materialTypes = [
  { id: "aluminum", label: "РИЗОЛИН алюминий" },
  { id: "copper", label: "РИЗОЛИН медь" },
  { id: "parking", label: "РИЗОЛИН Паркинг" },
  { id: "vapor", label: "РИЗОЛИН Пароизоляция" },
];

const DEFAULT_WORKS = [
  { id: "roof", title: "Ремонт плоской кровли", description: "Герметизация основания и устройство самоклеящегося покрытия без открытого огня.", image: "images/product-roll.jpg" },
  { id: "junction", title: "Гидроизоляция примыканий", description: "Подготовка поверхности, усиление стыков и защита сложных узлов от протечек.", image: "images/rizolin-fsa.webp" },
];

const application = [
  { id: "flat", label: "Плоские кровли" },
  { id: "canopy", label: "Навесы" },
  { id: "visor", label: "Козырьки" },
  { id: "parking", label: "Паркинги" },
  { id: "garage", label: "Гаражи" },
  { id: "foundation", label: "Фундаменты" },
  { id: "seams", label: "Стыки и примыкания" },
];

type Spec = { k: string; v: string };
type Product = {
  id: string;
  name: string;
  short: string;
  badge?: string;
  image: string;
  purpose: string;
  desc: string;
  specs: Spec[];
  usage: string[];
};

const products: Product[] = [
  {
    id: "fsa",
    name: "РИЗОЛИН ФСа",
    short: "Алюминиевая фольга",
    badge: "Хит",
    image: PHOTO.fsa,
    purpose: "Кровельный фольгированный",
    desc: "Профессиональный самоклеящийся рулонный гидроизоляционный кровельный битумно-полимерный фольгированный материал. Основа — армирующая стеклоткань, верхний слой — алюминиевая фольга, отражающая УФ и замедляющая старение битума. Монтаж без открытого огня.",
    specs: [
      { k: "Верхний слой", v: "Алюминиевая фольга 30 мкм" },
      { k: "Армирование", v: "Стеклоткань" },
      { k: "Толщина", v: "1,5–3,0 мм" },
      { k: "Разрывная сила", v: "до 1000 / 1100 Н" },
      { k: "Теплостойкость", v: "+60 °C" },
      { k: "Гибкость на брусе", v: "−25 °C" },
      { k: "Темп. эксплуатации", v: "−50 … +60 °C" },
      { k: "Размер рулона", v: "10 × 1 м" },
    ],
    usage: ["Мягкая кровля", "Ремонт кровли", "Фундаменты", "Бассейны", "Трубопроводы"],
  },
  {
    id: "fsa-arktika",
    name: "РИЗОЛИН ФСа «Арктик»",
    short: "Морозостойкая фольга",
    badge: "Мороз",
    image: PHOTO.fsa,
    purpose: "Зимний монтаж кровли",
    desc: "Морозостойкая модификация ФСа с алюминиевой фольгой для устройства и ремонта кровли при низких температурах. Сохраняет эластичность и адгезию в условиях сильных морозов.",
    specs: [
      { k: "Верхний слой", v: "Алюминиевая фольга" },
      { k: "Армирование", v: "Стеклоткань" },
      { k: "Гибкость на брусе", v: "−35 °C" },
      { k: "Темп. эксплуатации", v: "до −60 °C" },
      { k: "Теплостойкость", v: "+60 °C" },
      { k: "Монтаж", v: "Без огня" },
      { k: "Размер рулона", v: "10 × 1 м" },
    ],
    usage: ["Зимний монтаж", "Северные регионы", "Холодные кровли", "Ремонт зимой"],
  },
  {
    id: "fsa-premium",
    name: "РИЗОЛИН ФСа «Премиум»",
    short: "Фольгированный премиум",
    badge: "Премиум",
    image: PHOTO.fsa,
    purpose: "Ответственная кровля",
    desc: "Премиальная версия фольгированного материала с улучшенными характеристиками для ответственных кровельных объектов и максимального срока службы покрытия.",
    specs: [
      { k: "Верхний слой", v: "Фольгированный" },
      { k: "Армирование", v: "Стеклоткань" },
      { k: "Теплостойкость", v: "+60 °C" },
      { k: "Гибкость на брусе", v: "−25 °C" },
      { k: "Темп. эксплуатации", v: "−50 … +60 °C" },
      { k: "Монтаж", v: "Без огня" },
      { k: "Размер рулона", v: "10 × 1 м" },
    ],
    usage: ["Ответственные кровли", "Премиум-объекты", "Долговечная кровля"],
  },
  {
    id: "as",
    name: "РИЗОЛИН АС",
    short: "Самоклеящийся с двух сторон",
    image: PHOTO.as,
    purpose: "Гидроизоляция универсальная",
    desc: "Самоклеящийся с двух сторон рулонный материал для гидроизоляции фундаментов, бассейнов, балконов, стыков и швов, кровель гаражей и бытовок. Не требует специального оборудования — снимите разделительную плёнку и прикатайте валиком.",
    specs: [
      { k: "Тип", v: "Самоклеящийся с двух сторон" },
      { k: "Покрытие", v: "Полимерная плёнка" },
      { k: "Армирование", v: "Стеклоткань" },
      { k: "Вес", v: "1,7 кг/м²" },
      { k: "Теплостойкость", v: "+60 °C" },
      { k: "Гибкость на брусе", v: "−25 °C" },
      { k: "Размер рулона", v: "10 × 1 м" },
    ],
    usage: ["Фундаменты", "Бассейны", "Балконы и лоджии", "Гаражи и бытовки", "Стыки и швы", "Теплотрассы"],
  },
  {
    id: "as-arktika",
    name: "РИЗОЛИН АС «Арктик»",
    short: "Морозостойкая гидроизоляция",
    badge: "Мороз",
    image: PHOTO.as,
    purpose: "Зимняя гидроизоляция",
    desc: "Морозостойкая модификация РИЗОЛИН АС для гидроизоляции конструкций при низких температурах: фундаментов, стыков, трубопроводов и перекрытий.",
    specs: [
      { k: "Тип", v: "Самоклеящийся с двух сторон" },
      { k: "Армирование", v: "Стеклоткань" },
      { k: "Гибкость на брусе", v: "−35 °C" },
      { k: "Темп. эксплуатации", v: "до −60 °C" },
      { k: "Монтаж", v: "Без огня" },
      { k: "Размер рулона", v: "10 × 1 м" },
    ],
    usage: ["Зимняя гидроизоляция", "Фундаменты", "Северные регионы", "Трубопроводы"],
  },
  {
    id: "parobarrier",
    name: "РИЗОЛИН Паробарьер",
    short: "Пароизоляция",
    image: PHOTO.parobarrier,
    purpose: "Защита от пара",
    desc: "Самоклеящийся пароизоляционный материал для защиты утеплителя и строительных конструкций от паров воды изнутри помещения. Препятствует образованию конденсата, грибка и коррозии.",
    specs: [
      { k: "Назначение", v: "Пароизоляция" },
      { k: "Основа", v: "Полиэфирное полотно / стеклоткань" },
      { k: "Монтаж", v: "Внахлёст, без огня" },
      { k: "Климат", v: "Все зоны РФ" },
      { k: "Размер рулона", v: "1 × 10 м" },
    ],
    usage: ["Утеплённые кровли", "Межэтажные перекрытия", "Цокольные перекрытия", "Каркасные стены", "Полы по бетону"],
  },
];

function Container({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn("mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-8", className)}>{children}</div>;
}

function Reveal({ children, className, delay = 0 }: { children: ReactNode; className?: string; delay?: number }) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.12 },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={ref} className={cn("reveal", visible && "is-visible", className)} style={{ transitionDelay: `${delay}ms` }}>
      {children}
    </div>
  );
}

function Button({
  children,
  href,
  variant = "primary",
  icon,
  className,
}: {
  children: ReactNode;
  href: string;
  variant?: "primary" | "secondary" | "outline";
  icon?: IconName;
  className?: string;
}) {
  const variants = {
    primary: "bg-terra-500 text-white hover:bg-terra-600",
    secondary: "bg-coal-800 text-sand-100 ring-1 ring-inset ring-coal-700 hover:bg-coal-700",
    outline: "border border-coal-700 bg-coal-900 text-sand-100 hover:border-terra-400 hover:text-terra-300",
  };

  return (
    <a
      href={href}
      className={cn(
        "inline-flex items-center justify-center gap-2 rounded-md px-5 py-3 text-sm font-bold shadow-industrial transition-colors",
        variants[variant],
        className,
      )}
    >
      {icon && <Icon name={icon} className="h-4 w-4" />}
      {children}
    </a>
  );
}

function Logo() {
  return (
    <span className="grid h-11 w-11 place-items-center rounded bg-terra-500 text-white">
      <Icon name="layers" className="h-6 w-6" />
    </span>
  );
}

function SectionLabel({ children }: { children: ReactNode }) {
  return <div className="text-sm font-extrabold uppercase tracking-wide text-terra-400">{children}</div>;
}



function TopBar() {
  return (
    <div className="hidden border-b border-coal-800 bg-coal-900 text-sand-300 md:block">
      <Container className="flex h-9 items-center justify-between text-xs">
        <div className="flex items-center gap-5">
          <span className="flex items-center gap-1.5"><Icon name="mapPin" className="h-3.5 w-3.5 text-terra-400" /><T k="contact.city">{contacts.city}</T></span>
          <span className="flex items-center gap-1.5"><Icon name="clock" className="h-3.5 w-3.5 text-terra-400" /><T k="contact.hours.value">{contacts.hours}</T></span>
        </div>
        <a href={`mailto:${contacts.email}`} className="hover:text-sand-100"><T k="contact.email.value">{contacts.email}</T></a>
      </Container>
    </div>
  );
}

function Header() {
  const [open, setOpen] = useState(false);
  return (
    <header className="sticky top-0 z-40 border-b border-coal-800 bg-coal-950/95 backdrop-blur">
      <TopBar />
      <Container className="flex min-h-16 items-center justify-between gap-4 py-3">
        <a href="#top" className="flex items-center gap-3">
          <Logo />
          <span>
            <span className="block text-lg font-extrabold leading-tight text-sand-100"><T k="header.brand">{contacts.brand}</T></span>
            <span className="block text-xs font-semibold uppercase tracking-wide text-sand-500"><T k="header.tagline">{contacts.tagline}</T></span>
          </span>
        </a>

        <nav className="hidden items-center gap-5 text-sm font-semibold text-sand-300 lg:flex">
          <a href="#products" className="hover:text-terra-300"><T k="nav.products">Товар</T></a>
          <a href="#assortment" className="hover:text-terra-300"><T k="nav.assortment">Ассортимент</T></a>
          <a href="#use" className="hover:text-terra-300"><T k="nav.use">Применение</T></a>
          <a href="#contacts" className="hover:text-terra-300"><T k="nav.contacts">Контакты</T></a>
        </nav>

        <div className="hidden items-center gap-3 sm:flex">
          <a href={`tel:${contacts.phoneHref}`} className="text-right text-sm font-extrabold text-sand-100 hover:text-terra-300">
            <T k="contact.phone.value">{contacts.phoneLabel}</T>
            <span className="block text-[11px] font-medium text-sand-500"><T k="header.phoneSub">телефон / факс</T></span>
          </a>
          <Button href={`tel:${contacts.phoneHref}`} variant="primary" icon="phone"><T k="btn.header.call">Позвонить</T></Button>
        </div>

        <button
          type="button"
          onClick={() => setOpen((value) => !value)}
          className="grid h-10 w-10 place-items-center rounded-md border border-coal-700 text-sand-100 lg:hidden"
          aria-label="Меню"
        >
          <Icon name={open ? "close" : "menu"} className="h-5 w-5" />
        </button>
      </Container>
      {open && (
        <Container className="border-t border-coal-800 pb-4 lg:hidden">
          <nav className="grid gap-1 pt-3 text-sm font-semibold text-sand-200">
            <a href="#products" onClick={() => setOpen(false)} className="rounded px-2 py-2 hover:bg-coal-900"><T k="nav.products">Товар</T></a>
            <a href="#assortment" onClick={() => setOpen(false)} className="rounded px-2 py-2 hover:bg-coal-900"><T k="nav.assortment">Ассортимент</T></a>
            <a href="#use" onClick={() => setOpen(false)} className="rounded px-2 py-2 hover:bg-coal-900"><T k="nav.use">Применение</T></a>
            <a href="#contacts" onClick={() => setOpen(false)} className="rounded px-2 py-2 hover:bg-coal-900"><T k="nav.contacts">Контакты</T></a>
            <a href={`tel:${contacts.phoneHref}`} className="mt-2 rounded bg-terra-500 px-3 py-3 text-center text-white"><T k="contact.phone.value">{contacts.phoneLabel}</T></a>
          </nav>
        </Container>
      )}
    </header>
  );
}

function Hero() {
  const { asset } = useEditMode();
  return (
    <section id="top" className="relative isolate overflow-hidden bg-coal-950 py-16 text-sand-100 sm:py-20 lg:py-24">
      <img src={asset("hero.main", productImage)} alt="Рулон самоклеящегося материала РИЗОЛИН" className="absolute inset-0 -z-20 h-full w-full object-cover opacity-35" />
      <div className="absolute inset-0 -z-10 bg-gradient-to-r from-coal-950 via-coal-950/92 to-coal-900/50" />
      <div className="pointer-events-none absolute -right-32 top-1/2 -z-10 h-[28rem] w-[28rem] -translate-y-1/2 rounded-full bg-terra-600/25 blur-3xl" />
      <div className="pointer-events-none absolute inset-0 -z-10 hero-grid opacity-50" />
      <Container>
        <div className="grid items-center gap-8 lg:grid-cols-[0.7fr_1.3fr]">
          <Reveal>
            <div className="mb-5 inline-flex rounded bg-terra-500 px-3 py-1 text-xs font-extrabold uppercase tracking-wide text-white">
              <T k="hero.badge">Оптом и в розницу со склада в Миассе</T>
            </div>
            <h1 className="text-4xl font-extrabold leading-tight sm:text-5xl lg:text-6xl">
              <T k="hero.h1">Самоклеящиеся кровельные материалы РИЗОЛИН</T>
            </h1>
            <p className="mt-5 max-w-2xl text-lg leading-relaxed text-sand-300">
              <T k="hero.desc">Продажа рулонной кровли и гидроизоляции для плоских крыш, навесов, паркингов и фундаментов. Без горелки, без наплавления, срок службы более 25 лет.</T>
            </p>
            <div className="mt-7 flex flex-col gap-3 sm:flex-row">
              <Button href={`tel:${contacts.phoneHref}`} variant="primary" icon="phone"><T k="btn.hero.price">Узнать цену</T></Button>
              <Button href={`mailto:${contacts.email}`} variant="outline" icon="mail"><T k="btn.hero.mail">Написать на почту</T></Button>
            </div>
            <p className="mt-6 flex items-center gap-2 text-sm text-sand-300">
              <Icon name="shield" className="h-4 w-4 shrink-0 text-terra-400" />
              <T k="hero.trust">{`${contacts.companyShort} — на рынке кровельных материалов с ${contacts.since} года`}</T>
            </p>
          </Reveal>

          <Reveal delay={100} className="relative hidden lg:block">
            <div className="pointer-events-none absolute -inset-8 -z-10 rounded-full bg-terra-600/20 blur-3xl" />
            <div className="h-[24rem] w-full overflow-hidden rounded-2xl border border-coal-700 shadow-2xl">
              <img src={asset("hero.logo", logoSrc)} alt="Материалы РИЗОЛИН" className="block h-full w-full object-cover" />
            </div>
          </Reveal>
        </div>

        <Reveal delay={120} className="mt-10 grid grid-cols-2 gap-px overflow-hidden rounded-lg border border-coal-800 bg-coal-800 lg:grid-cols-4">
          {advantages.map((item) => (
            <div key={item.id} className="bg-coal-900 p-4">
              <Icon name={item.icon} className="h-6 w-6 text-terra-400" />
              <div className="mt-3 font-extrabold text-sand-100"><T k={`adv.${item.id}.title`}>{item.title}</T></div>
              <div className="mt-1 text-sm text-sand-500"><T k={`adv.${item.id}.text`}>{item.text}</T></div>
            </div>
          ))}
        </Reveal>
      </Container>
    </section>
  );
}

function Assortment() {
  return (
    <section id="assortment" className="py-12 sm:py-16">
      <Container>
        <div className="grid gap-8 lg:grid-cols-[0.9fr_1.4fr]">
          <Reveal>
            <SectionLabel><T k="sec.assortment.label">Ассортимент</T></SectionLabel>
            <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-sand-100 sm:text-4xl"><T k="sec.assortment.title">Что можно заказать</T></h2>
            <p className="mt-4 leading-relaxed text-sand-300"><T k="sec.assortment.desc">Держим ходовые позиции РИЗОЛИН и привозим под объект. Поможем выбрать тип материала и посчитать количество рулонов.</T></p>
            <div className="mt-5 flex flex-wrap gap-2">
              {materialTypes.map((item) => (
                <span key={item.id} className="rounded border border-coal-700 bg-coal-850 px-3 py-1.5 text-xs font-bold text-sand-200"><T k={`mat.${item.id}`}>{item.label}</T></span>
              ))}
            </div>
          </Reveal>

          <Reveal delay={90} className="overflow-hidden rounded-lg border border-coal-800 bg-coal-900 shadow-industrial">
            <div className="grid grid-cols-[1.1fr_1.4fr_1.2fr] bg-coal-850 px-4 py-3 text-xs font-extrabold uppercase tracking-wide text-sand-300 max-sm:hidden">
              <span><T k="th.assortment.material">Материал</T></span>
              <span><T k="th.assortment.use">Назначение</T></span>
              <span><T k="th.assortment.note">Примечание</T></span>
            </div>
            {assortment.map((row) => (
              <div key={row.id} className="grid gap-2 border-t border-coal-800 px-4 py-4 text-sm sm:grid-cols-[1.1fr_1.4fr_1.2fr]">
                <div className="font-extrabold text-sand-100"><T k={`assort.${row.id}.name`}>{row.name}</T></div>
                <div className="text-sand-300"><T k={`assort.${row.id}.use`}>{row.use}</T></div>
                <div className="text-sand-500"><T k={`assort.${row.id}.note`}>{row.note}</T></div>
              </div>
            ))}
          </Reveal>
        </div>
      </Container>
    </section>
  );
}

function UseCases() {
  const { gallery } = useEditMode();
  const works = gallery.length ? gallery : DEFAULT_WORKS;
  const [active, setActive] = useState<(typeof works)[number] | null>(null);
  return (
    <section id="use" className="border-y border-coal-800 bg-coal-900 py-10 sm:py-12">
      <Container>
        <Reveal className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <div><SectionLabel><T k="sec.use.label">Применение</T></SectionLabel><h2 className="mt-2 text-2xl font-extrabold text-sand-100 sm:text-3xl"><T k="sec.use.title">Для ремонта и устройства гидроизоляции</T></h2></div>
          <div className="flex max-w-2xl flex-wrap gap-2">{application.map(item=><span key={item.id} className="rounded bg-coal-850 px-3 py-2 text-sm font-bold text-sand-200 ring-1 ring-coal-700"><T k={`app.${item.id}`}>{item.label}</T></span>)}</div>
        </Reveal>
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{works.map(work=><button key={work.id} type="button" onClick={()=>setActive(work)} className="group overflow-hidden rounded-xl border border-coal-800 bg-coal-850 text-left hover:border-terra-500"><img src={work.image} alt={work.title} className="aspect-[4/3] w-full object-cover transition duration-500 group-hover:scale-105"/><div className="p-4 font-extrabold text-sand-100">{work.title}</div></button>)}</div>
      </Container>
      {active&&<div className="fixed inset-0 z-[90] grid place-items-center bg-black/80 p-4" onClick={()=>setActive(null)}><div className="grid max-h-[92vh] w-full max-w-5xl overflow-auto rounded-2xl border border-coal-700 bg-coal-900 md:grid-cols-[1.35fr_1fr]" onClick={e=>e.stopPropagation()}><img src={active.image} alt={active.title} className="h-full max-h-[78vh] w-full object-cover"/><div className="relative p-6 sm:p-8"><button type="button" className="absolute right-4 top-4 text-sand-300" onClick={()=>setActive(null)}><Icon name="close"/></button><SectionLabel>Выполненный объект</SectionLabel><h3 className="mt-3 pr-8 text-2xl font-extrabold text-sand-100">{active.title}</h3><p className="mt-4 whitespace-pre-line leading-relaxed text-sand-300">{active.description}</p></div></div></div>}
    </section>
  );
}
function Products() {
  const { asset } = useEditMode();
  const [active, setActive] = useState<Product | null>(null);

  useEffect(() => {
    if (!active) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setActive(null);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [active]);

  return (
    <section id="products" className="py-12 sm:py-16">
      <Container>
        <Reveal>
          <SectionLabel><T k="sec.products.label">Товар</T></SectionLabel>
          <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-sand-100 sm:text-4xl"><T k="sec.products.title">Каталог материалов РИЗОЛИН</T></h2>
          <p className="mt-4 max-w-2xl leading-relaxed text-sand-300"><T k="sec.products.desc">Самоклеящиеся рулонные материалы под любую задачу. Нажмите на карточку, чтобы посмотреть характеристики и области применения.</T></p>
        </Reveal>

        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {products.map((p, i) => (
            <Reveal key={p.id} delay={(i % 3) * 70}>
              <button
                type="button"
                onClick={() => setActive(p)}
                className="group flex w-full flex-col overflow-hidden rounded-xl border border-coal-800 bg-coal-900 text-left transition-all hover:-translate-y-1 hover:border-terra-500/60"
              >
                <div className="relative aspect-[4/3] overflow-hidden bg-white">
                  <img
                    src={asset(`product.${p.id}`, p.image)}
                    alt={p.name}
                    loading="lazy"
                    onError={(e) => {
                      e.currentTarget.onerror = null;
                      e.currentTarget.src = productImage;
                    }}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  {p.badge && <span className="absolute left-3 top-3 rounded bg-terra-500 px-2.5 py-1 text-[0.65rem] font-extrabold uppercase tracking-wide text-white">{p.badge}</span>}
                </div>
                <div className="flex flex-1 flex-col p-4">
                  <div className="text-[11px] font-bold uppercase tracking-wide text-terra-400"><T k={`product.${p.id}.purpose`}>{p.purpose}</T></div>
                  <div className="mt-1 text-lg font-extrabold text-sand-100"><T k={`product.${p.id}.name`}>{p.name}</T></div>
                  <div className="mt-0.5 text-sm text-sand-500"><T k={`product.${p.id}.short`}>{p.short}</T></div>
                  <div className="mt-3 inline-flex items-center gap-1 text-sm font-bold text-terra-300">
                    Подробнее <Icon name="arrowRight" className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                  </div>
                </div>
              </button>
            </Reveal>
          ))}
        </div>
      </Container>

      {active && <ProductModal product={active} onClose={() => setActive(null)} />}
    </section>
  );
}

function ProductModal({ product, onClose }: { product: Product; onClose: () => void }) {
  const { asset } = useEditMode();
  const image = asset(`product.${product.id}`, product.image);
  return (
    <div
      className="fixed inset-0 z-[80] flex items-end justify-center bg-black/75 backdrop-blur-sm sm:items-center sm:p-6"
      onClick={onClose}
    >
      <div
        className="relative max-h-[94vh] w-full max-w-3xl overflow-y-auto rounded-t-2xl border border-coal-700 bg-coal-900 shadow-2xl sm:rounded-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Закрыть"
          className="absolute right-3 top-3 z-10 grid h-9 w-9 place-items-center rounded-full border border-coal-700 bg-coal-900/80 text-sand-200 backdrop-blur transition-colors hover:bg-coal-800"
        >
          <Icon name="close" className="h-5 w-5" />
        </button>

        <div className="relative aspect-[16/10] w-full overflow-hidden bg-coal-850 sm:aspect-[2/1]">
          <img
            src={image}
            alt={product.name}
            onError={(e) => {
              e.currentTarget.onerror = null;
              e.currentTarget.src = productImage;
            }}
            className="h-full w-full object-cover"
          />
          {product.badge && <span className="absolute left-4 top-4 rounded bg-terra-500 px-3 py-1 text-xs font-extrabold uppercase tracking-wide text-white">{product.badge}</span>}
        </div>

        <div className="p-6 sm:p-8">
          <div className="text-xs font-bold uppercase tracking-wide text-terra-400"><T k={`product.${product.id}.purpose`}>{product.purpose}</T></div>
          <h3 className="mt-1 text-2xl font-extrabold text-sand-100 sm:text-3xl"><T k={`product.${product.id}.name`}>{product.name}</T></h3>
          <p className="mt-3 leading-relaxed text-sand-300"><T k={`product.${product.id}.desc`}>{product.desc}</T></p>

          <h4 className="mt-6 text-sm font-extrabold uppercase tracking-wide text-sand-300"><T k="product.specs.title">Характеристики</T></h4>
          <dl className="mt-3 overflow-hidden rounded-lg border border-coal-800">
            {product.specs.map((s, i) => (
              <div key={s.k} className={cn("flex items-center justify-between gap-4 px-4 py-2.5 text-sm", i % 2 === 0 ? "bg-coal-850" : "bg-coal-900")}>
                <dt className="text-sand-500">{s.k}</dt>
                <dd className="text-right font-semibold text-sand-100">{s.v}</dd>
              </div>
            ))}
          </dl>

          <h4 className="mt-6 text-sm font-extrabold uppercase tracking-wide text-sand-300"><T k="product.usage.title">Применение</T></h4>
          <div className="mt-3 flex flex-wrap gap-2">
            {product.usage.map((a) => (
              <span key={a} className="rounded bg-coal-850 px-3 py-1.5 text-xs font-bold text-sand-200 ring-1 ring-coal-700">{a}</span>
            ))}
          </div>

          <div className="mt-7 flex flex-wrap gap-3">
            <Button href={`tel:${contacts.phoneHref}`} variant="primary" icon="phone"><T k="btn.product.call">Узнать цену</T></Button>
            <Button href={`mailto:${contacts.email}`} variant="outline" icon="mail"><T k="btn.product.mail">Задать вопрос</T></Button>
          </div>
        </div>
      </div>
    </div>
  );
}

function ContactLine({ icon, k, title, value, href }: { icon: IconName; k: string; title: string; value: string; href?: string }) {
  const content = (
    <>
      <span className="grid h-10 w-10 shrink-0 place-items-center rounded bg-terra-500/15 text-terra-300">
        <Icon name={icon} className="h-5 w-5" />
      </span>
      <span>
        <span className="block text-xs font-bold uppercase tracking-wide text-sand-500"><T k={`contact.${k}.title`}>{title}</T></span>
        <span className="block font-extrabold text-sand-100"><T k={`contact.${k}.value`}>{value}</T></span>
      </span>
    </>
  );

  if (href) {
    return <a href={href} className="flex items-center gap-3 rounded-lg border border-coal-800 bg-coal-900 p-4 transition-colors hover:border-terra-500">{content}</a>;
  }
  return <div className="flex items-center gap-3 rounded-lg border border-coal-800 bg-coal-900 p-4">{content}</div>;
}

function Contacts() {
  const [sent, setSent] = useState(false);
  const [sending, setSending] = useState(false);
  const [formError, setFormError] = useState("");
  return (
    <section id="contacts" className="py-12 sm:py-16">
      <Container>
        <div className="grid gap-8 lg:grid-cols-[1fr_0.9fr]">
          <Reveal>
            <SectionLabel><T k="sec.contacts.label">Контакты</T></SectionLabel>
            <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-sand-100 sm:text-4xl"><T k="sec.contacts.title">Связаться и запросить прайс</T></h2>
            <p className="mt-4 max-w-2xl leading-relaxed text-sand-300"><T k="sec.contacts.desc">Скажите площадь и тип объекта — подберём материал, рассчитаем рулоны и подскажем по монтажу без огня.</T></p>

            <div className="mt-7 grid gap-3 sm:grid-cols-2">
              <ContactLine icon="phone" k="phone" title="Телефон / факс" value={contacts.phoneLabel} href={`tel:${contacts.phoneHref}`} />
              <ContactLine icon="mail" k="email" title="E-mail" value={contacts.email} href={`mailto:${contacts.email}`} />
              <ContactLine icon="mapPin" k="address" title="Адрес" value={contacts.address} />
              <ContactLine icon="clock" k="hours" title="Режим работы" value={contacts.hours} />
            </div>

            <div className="mt-5 flex flex-wrap gap-3">
              <Button href={`tel:${contacts.phoneHref}`} variant="primary" icon="phone"><T k="btn.contacts.call">Позвонить</T></Button>
              <Button href={`mailto:${contacts.email}`} variant="secondary" icon="mail"><T k="btn.contacts.mail">Написать на почту</T></Button>
            </div>

            <p className="mt-6 text-xs leading-relaxed text-sand-500">
              <T k="contact.companyFull">{contacts.companyFull}</T><br />
              <T k="contact.inn">{`ИНН/КПП ${contacts.inn}`}</T>
            </p>
          </Reveal>

          <Reveal delay={100} className="rounded-lg border border-coal-800 bg-coal-900 p-5 shadow-industrial">
            {sent ? (
              <div className="grid min-h-64 place-items-center text-center">
                <div>
                  <div className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-terra-500/15 text-terra-400">
                    <Icon name="check" className="h-7 w-7" />
                  </div>
                  <h3 className="mt-4 text-xl font-extrabold text-sand-100"><T k="form.success.title">Заявка зафиксирована</T></h3>
                  <p className="mt-2 text-sm text-sand-300"><T k="form.success.desc">Перезвоним в рабочее время и согласуем детали.</T></p>
                  <Button href={`tel:${contacts.phoneHref}`} variant="primary" icon="phone" className="mt-5"><T k="form.success.call">Позвонить самому</T></Button>
                </div>
              </div>
            ) : (
              <form
                onSubmit={async (event) => {
                  event.preventDefault(); setSending(true); setFormError("");
                  const fd = new FormData(event.currentTarget);
                  try { await submitLead({ name: String(fd.get("name") || ""), phone: String(fd.get("phone") || ""), message: String(fd.get("message") || ""), website: String(fd.get("website") || "") }); setSent(true); }
                  catch { setFormError("Не удалось отправить заявку. Позвоните нам по телефону."); }
                  finally { setSending(false); }
                }}
                className="space-y-3"
              >
                <div className="text-lg font-extrabold text-sand-100"><T k="form.title">Быстрый запрос</T></div>
                <input name="name" required className="w-full rounded-md border border-coal-700 bg-coal-850 px-4 py-3 text-sm text-sand-100 placeholder:text-sand-500 outline-none focus:border-terra-400" placeholder="Ваше имя" />
                <input name="phone" required className="w-full rounded-md border border-coal-700 bg-coal-850 px-4 py-3 text-sm text-sand-100 placeholder:text-sand-500 outline-none focus:border-terra-400" placeholder="Телефон" />
                <textarea name="message" className="min-h-24 w-full resize-none rounded-md border border-coal-700 bg-coal-850 px-4 py-3 text-sm text-sand-100 placeholder:text-sand-500 outline-none focus:border-terra-400" placeholder="Что нужно? Например: плоская кровля 80 м²" />
                <input name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" />
                {formError && <p className="text-sm font-semibold text-red-400">{formError}</p>}
                <button type="submit" disabled={sending} className="w-full disabled:opacity-60 rounded-md bg-terra-500 px-5 py-3 text-sm font-extrabold text-white transition-colors hover:bg-terra-600">
                  <T k="form.submit">{sending ? "Отправка…" : "Отправить заявку"}</T>
                </button>
                <p className="text-xs leading-relaxed text-sand-500"><T k="form.consent">Нажимая кнопку, вы соглашаетесь на обработку персональных данных.</T></p>
              </form>
            )}
          </Reveal>
        </div>
      </Container>
    </section>
  );
}

function Footer() {
  return (
    <footer className="border-t border-coal-800 bg-coal-950 py-8 text-sand-500">
      <Container className="flex flex-col gap-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex items-center gap-3">
            <Logo />
            <div>
              <div className="font-extrabold text-sand-100"><T k="footer.brand">{contacts.companyShort}</T></div>
              <div className="text-xs"><T k="footer.sub">{`${contacts.tagline} · с ${contacts.since} года`}</T></div>
            </div>
          </div>
          <div className="flex flex-col gap-1 text-sm sm:text-right">
            <a href={`tel:${contacts.phoneHref}`} className="font-bold text-sand-200 hover:text-terra-300"><T k="contact.phone.value">{contacts.phoneLabel}</T></a>
            <a href={`mailto:${contacts.email}`} className="hover:text-sand-200"><T k="contact.email.value">{contacts.email}</T></a>
            <span className="text-xs"><T k="contact.address.value">{contacts.address}</T></span>
          </div>
        </div>
        <div className="border-t border-coal-800 pt-4">
          <div className="text-xs leading-relaxed">
            <T k="footer.legal">{`${contacts.companyFull} · ИНН/КПП ${contacts.inn}. Продажа материалов РИЗОЛИН. Информация на сайте не является публичной офертой.`}</T>
          </div>
        </div>
      </Container>
    </footer>
  );
}

function FloatingCall() {
  const { edit } = useEditMode();
  if (edit) return null;
  return (
    <a
      href={`tel:${contacts.phoneHref}`}
      aria-label="Позвонить"
      className="fixed bottom-5 right-5 z-40 grid h-13 w-13 place-items-center rounded-full bg-terra-500 text-white shadow-xl shadow-black/40 transition-transform hover:scale-105 sm:hidden"
    >
      <Icon name="phone" className="h-6 w-6" />
    </a>
  );
}

function SiteContent() {
  const { edit } = useEditMode();
  return (
    <div className={edit ? "pb-44" : ""}>
      <Header />
      <main>
        <Hero />
        <Products />
        <Assortment />
        <UseCases />
        <Contacts />
      </main>
      <Footer />
      <FloatingCall />
    </div>
  );
}

export default function Site() {
  return (
    <EditModeProvider>
      <SiteContent />
      <EditBar />
    </EditModeProvider>
  );
}
