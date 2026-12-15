import {useTranslation} from "react-i18next";
import {FaFacebookF, FaInstagram, FaWhatsapp} from "react-icons/fa";
import {LuMail, LuMapPin, LuPhone} from "react-icons/lu";
import logo from "../assets/logo.png";

// TODO: Replace placeholder contact details with real restaurant contact info.
const CONTACT_PHONES = [
  {label: "+20 100 000 0000 (placeholder)", href: "tel:+201000000000"},
  {label: "+20 120 000 0000 (placeholder)", href: "tel:+201200000000"},
];

const MAPS_URL =
  "https://www.google.com/maps/search/?api=1&query=Downtown%2C+El+Gouna%2C+Egypt";

// TODO: Replace placeholder URLs with real social media profile links.
const SOCIAL_LINKS = [
  {
    key: "facebook",
    label: "Facebook",
    href: "https://www.facebook.com/your-restaurant-page",
    Icon: FaFacebookF,
    hoverClass:
      "hover:shadow-[0_10px_24px_rgba(24,119,242,0.28)]",
  },
  {
    key: "instagram",
    label: "Instagram",
    href: "https://www.instagram.com/your-restaurant-page",
    Icon: FaInstagram,
    hoverClass:
      "hover:shadow-[0_10px_24px_rgba(225,48,108,0.28)]",
  },
  {
    key: "whatsapp",
    label: "WhatsApp",
    href: "https://wa.me/201000000000",
    Icon: FaWhatsapp,
    hoverClass:
      "hover:shadow-[0_10px_24px_rgba(37,211,102,0.28)]",
  },
];

function Footer() {
  const {t} = useTranslation();
  const year = new Date().getFullYear();

  return (
    <footer className="mt-10 border-t border-border pt-10 pb-6 sm:mt-14 sm:pt-12">
      <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,0.8fr)_minmax(0,1fr)] lg:gap-12">
        <div className="min-w-0">
          <div className="flex items-center gap-3">
            <img
              className="size-12 rounded-full border border-border-strong object-cover"
              src={logo}
              alt={t("nav.logoAlt")}
              loading="lazy"
              decoding="async"
            />
            <div>
              <p className="font-heading text-base font-semibold tracking-widest text-text-heading">
                ATHENA
              </p>
              <p className="text-2xs tracking-[0.18em] text-text-muted">
                GREEK TAVERNA
              </p>
            </div>
          </div>
          <p className="mt-4 max-w-sm text-sm/6 text-text-muted">
            {t("home.footer.tagline")}
          </p>
          <a
            href={MAPS_URL}
            target="_blank"
            rel="noreferrer noopener"
            className="group mt-5 inline-flex max-w-sm items-start gap-2.5 text-sm/6 text-text-muted no-underline transition-colors duration-300 hover:text-primary"
          >
            <span className="mt-0.5 inline-flex size-8 shrink-0 items-center justify-center rounded-full border border-border bg-surface text-athena-gold transition-all duration-300 group-hover:-translate-y-0.5 group-hover:border-athena-gold group-hover:bg-primary-tint group-hover:text-primary">
              <LuMapPin className="size-4" aria-hidden="true" />
            </span>
            <span className="pt-1 underline decoration-border-strong underline-offset-4 transition-colors duration-300 group-hover:decoration-athena-gold">
              {t("home.footer.address")}
            </span>
          </a>
        </div>

        <div className="min-w-0">
          <h2 className="font-heading text-sm font-semibold tracking-[0.12em] text-text-heading uppercase">
            {t("home.footer.contactTitle")}
          </h2>
          <ul className="mt-4 space-y-3">
            {CONTACT_PHONES.map((phone) => (
              <li key={phone.href}>
                <a
                  href={phone.href}
                  className="group inline-flex min-h-10 items-center gap-3 text-sm text-text-body no-underline transition-colors duration-300 hover:text-primary"
                >
                  <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-full border border-border bg-surface text-athena-gold transition-all duration-300 group-hover:-translate-y-0.5 group-hover:border-athena-gold group-hover:bg-primary-tint group-hover:text-primary">
                    <LuPhone className="size-4" aria-hidden="true" />
                  </span>
                  <span dir="ltr" className="tracking-wide">
                    {phone.label}
                  </span>
                </a>
              </li>
            ))}
            <li>
              <a
                href="mailto:info@athenagreektaverna.com"
                className="group inline-flex min-h-10 items-center gap-3 text-sm text-text-body no-underline transition-colors duration-300 hover:text-primary"
              >
                <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-full border border-border bg-surface text-athena-gold transition-all duration-300 group-hover:-translate-y-0.5 group-hover:border-athena-gold group-hover:bg-primary-tint group-hover:text-primary">
                  <LuMail className="size-4" aria-hidden="true" />
                </span>
                <span className="break-all">info@athenagreektaverna.com</span>
              </a>
            </li>
          </ul>
          {/* <p className="mt-4 text-xs leading-5 text-text-subtle">
            {t("home.footer.contactNote")}
          </p> */}
        </div>

        <div className="min-w-0">
          <h2 className="font-heading text-sm font-semibold tracking-[0.12em] text-text-heading uppercase">
            {t("home.footer.followTitle")}
          </h2>
          <p className="mt-4 max-w-xs text-sm/6 text-text-muted">
            {t("home.footer.followText")}
          </p>
          <div className="mt-5 flex flex-wrap items-center gap-3">
            {SOCIAL_LINKS.map(({key, label, href, Icon, hoverClass}) => (
              <a
                key={key}
                href={href}
                target="_blank"
                rel="noreferrer noopener"
                aria-label={label}
                title={label}
                className={`inline-flex size-11 items-center justify-center rounded-full border border-border-strong bg-surface text-primary shadow-[0_2px_8px_rgba(23,56,76,0.06)] transition-all duration-300 ease-out hover:-translate-y-1 hover:scale-[1.06] ${hoverClass}`}
              >
                <Icon
                  className="size-[18px] transition-transform duration-300 ease-out"
                  aria-hidden="true"
                />
              </a>
            ))}
          </div>
        </div>
      </div>

      <div className="mt-10 flex flex-col items-start justify-between gap-3 border-t border-border pt-5 text-2xs tracking-widest text-text-muted sm:flex-row sm:items-center">
        <span className="font-heading text-xs italic tracking-normal text-text-body">
          {t("home.story.welcomeGreek")}{" "}
          <i className="not-italic text-athena-gold">·</i>{" "}
          {t("home.footer.welcome")}
        </span>
        <span>{t("home.footer.madeWithHeart")}</span>
        <span>
          © {year} Athena Greek Taverna. {t("home.footer.rights")}
        </span>
      </div>
    </footer>
  );
}

export default Footer;
