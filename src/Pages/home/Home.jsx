import { Link } from "react-router";
import { useTranslation } from "react-i18next";
import { LuArrowRight, LuBot, LuMapPin } from "react-icons/lu";
import tableImage from "../../assets/athena-table.png";
import Navbar from "../../components/Navbar";
import Footer from "../../components/Footer";
import FeedbackSection from "../../components/FeedbackSection";
import ReviewsSection from "../../components/ReviewsSection";
import RestaurantInfoSection from "../../components/RestaurantInfoSection";

const Home = () => {
  const { t } = useTranslation();

  return (
    <div className="bg-athena-cream">
      <main className="mx-auto w-full max-w-7xl overflow-x-clip px-4 text-text-body sm:px-6 lg:px-8">
        <Navbar />

        {/* Hero */}
        <section
          className="grid grid-cols-1 items-center gap-10 py-12 sm:py-16 md:min-h-155 md:grid-cols-2 md:gap-12 md:py-20 lg:gap-24 lg:py-28"
          aria-labelledby="home-title"
        >
          <div className="min-w-0 max-md:max-w-xl">
            <h1
              id="home-title"
              className="font-heading text-5xl font-semibold leading-none tracking-tighter sm:text-6xl md:text-5xl lg:text-6xl xl:text-7xl"
            >
              {t("home.hero.title.line1")}
              <br />
              {t("home.hero.title.line2")}{" "}
              <em className="font-medium text-athena-gold">
                {t("home.hero.title.accent")}
              </em>
            </h1>
            <p className="mb-8 mt-5 max-w-md text-sm/6 text-text-muted sm:mt-7 sm:text-base/7">
              {t("home.hero.description")}
            </p>
            
            <div className="flex flex-col items-stretch gap-3 sm:flex-row sm:items-center sm:gap-4">
              <Link
                className="group inline-flex min-h-12 items-center justify-center gap-3 !text-athena-gold-soft rounded-button bg-gradient-primary px-6 text-2xs font-semibold tracking-widest no-underline shadow-floating transition-all hover:-translate-y-0.5 hover:shadow-floating-hover"
                to="/Chat"
              >
                <LuBot
                  className="size-4 text-athena-gold-soft"
                  aria-hidden="true"
                />
                {t("home.hero.askAi")}
              </Link>
              <Link
                className="group inline-flex min-h-12 items-center justify-center gap-3 rounded-button border border-border-strong bg-surface px-6 text-2xs font-semibold tracking-widest text-text-heading no-underline transition-all hover:-translate-y-0.5 hover:border-athena-gold hover:bg-surface-hover hover:shadow-card"
                to="/Menu"
              >
                {t("home.hero.exploreMenu")}
                <LuArrowRight
                  className="size-4 text-athena-gold transition-transform motion-safe:group-hover:translate-x-0.5 rtl:rotate-180"
                  aria-hidden="true"
                />
              </Link>
            </div>







            <div className="mt-8 flex items-center gap-2.5 text-xs/5 tracking-wide text-text-muted md:mt-12">
              <LuMapPin
                className="size-4 shrink-0 text-athena-gold"
                aria-hidden="true"
              />
              <span>
                {t("home.hero.inspiredBy")}
                <br />
                <strong className="font-medium text-text-heading">
                  {t("home.hero.servedWith")}
                </strong>
              </span>
            </div>
          </div>

          <div className="relative min-w-0 pb-3 pr-3 sm:pb-5 sm:pr-5 max-md:mx-auto max-md:w-full max-md:max-w-160 rtl:pr-0 rtl:pl-3 sm:rtl:pl-5">
            <div className="relative aspect-square overflow-hidden rounded-b-xs rounded-t-[48%/35%] bg-surface-tint shadow-card before:pointer-events-none before:absolute before:inset-3 before:z-1 before:rounded-[inherit] before:border before:border-white/50 after:pointer-events-none after:absolute after:inset-x-0 after:bottom-0 after:top-9/20 after:bg-linear-to-b after:from-transparent after:to-ink/70 sm:aspect-4/3 md:aspect-5/4">
              <img
                className="block size-full object-cover"
                src={tableImage}
                alt={t("home.hero.imageAlt")}
              />
            </div>
            <div className="absolute inset-x-5 bottom-8 z-2 flex justify-between gap-3 text-2xs tracking-widest text-white sm:inset-x-8 sm:bottom-11">
              <span>{t("home.hero.madeToBeShared")}</span>
              <span className="font-arabic tracking-normal">
                {t("home.hero.greekHospitality")}
              </span>
            </div>
            <div className="absolute -start-4 bottom-10 z-3 flex size-18 -rotate-11 flex-col items-center justify-center gap-0.5 rounded-full border border-athena-gold bg-app text-primary sm:-start-6 sm:bottom-16 sm:size-22 lg:-start-8">
              <span className="font-arabic text-2xs tracking-widest sm:text-xs">
                ΑΘΗΝΑ
              </span>
              <small className="text-2xs tracking-widest text-athena-gold">
                {t("home.hero.est")}
              </small>
              <b className="font-heading text-xs font-medium sm:text-sm">
                {t("home.hero.year")}
              </b>
            </div>
            <p className="absolute end-0 top-1/6 m-0 hidden text-2xs tracking-widest text-text-muted [writing-mode:vertical-rl] sm:block">
              {t("home.hero.goodFood")}
            </p>
          </div>
        </section>

        {/* Story */}
        <section
          className="relative mx-auto max-w-3xl px-2 text-center sm:px-6 before:absolute before:start-0 before:top-1/2 before:hidden before:h-px before:w-20 before:bg-border-strong md:before:block lg:before:w-28 after:absolute after:end-0 after:top-1/2 after:hidden after:h-px after:w-20 after:bg-border-strong md:after:block lg:after:w-28"
          id="story"
          aria-labelledby="story-title"
        >
          <div className="mb-4 text-2xl text-athena-gold" aria-hidden="true">
            ✳
          </div>

          <h2
            id="story-title"
            className="font-heading text-4xl font-semibold leading-tight tracking-tight sm:text-5xl"
          >
            {t("home.story.title")}
            <br />
            <em className="font-medium text-athena-gold">
              {t("home.story.accent")}
            </em>
          </h2>
          <p className="mx-auto mb-4 mt-5 max-w-xl text-sm/6 text-text-muted sm:text-base/7">
            {t("home.story.description")}
          </p>
          <span className="font-heading text-sm italic text-text-heading">
            {t("home.story.welcomeGreek")}{" "}
            <i className="not-italic text-athena-gold">·</i>{" "}
            {t("home.story.welcome")}
          </span>
        </section>

        <RestaurantInfoSection />
        <FeedbackSection />
      </main>

      <ReviewsSection />

      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <Footer />
      </div>
    </div>
  );
};

export default Home;
