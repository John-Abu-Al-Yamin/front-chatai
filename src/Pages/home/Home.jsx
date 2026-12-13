import { Link } from "react-router";
import { LuArrowDown, LuArrowUpRight, LuSparkles, LuUtensilsCrossed } from "react-icons/lu";
import tableImage from "../../assets/athena-table.png";
import "./Home.css";

const experiences = [
  {
    title: "Chat with AI",
    description: "Ask about our dishes, ingredients, prices, and the little details that make them special.",
    href: "/Chat",
    action: "Meet your guide",
    icon: LuSparkles,
    className: "home-experience-chat",
  },
  {
    title: "Explore Menu",
    description: "Take a closer look at the flavors, traditions, and favorites on our table.",
    href: "/Menu",
    action: "See what’s cooking",
    icon: LuUtensilsCrossed,
    className: "home-experience-menu",
  },
];

function Home() {
  return (
    <main className="athena-home">
      <header className="home-header">
        <Link className="home-wordmark" to="/" aria-label="Athena Greek Taverna home">
          <span className="home-wordmark-mark" aria-hidden="true">A</span>
          <span>ATHENA <span className="home-wordmark-light">GREEK TAVERNA</span></span>
        </Link>
        <span className="home-header-note"><span className="home-open-dot" /> A little taste of Greece</span>
      </header>

      <section className="home-hero" aria-labelledby="home-title">
        <div className="home-copy">
          <p className="home-eyebrow"><span /> A table set for you</p>
          <h1 id="home-title">Discover the<br /><em>Taste of Greece</em></h1>
          <p className="home-intro">A little sunshine, a lot of soul. Explore our menu and let our AI assistant help you discover your next favorite dish.</p>
          <a className="home-scroll-link" href="#the-experience"><span className="home-scroll-icon"><LuArrowDown aria-hidden="true" /></span> FIND YOUR FAVORITE</a>
        </div>

        <div className="home-photo-wrap">
          <img className="home-photo" src={tableImage} alt="A Greek taverna table with grilled octopus, olives, lemon, and fresh herbs" />
          <div className="home-photo-caption"><span>MADE TO BE SHARED</span><span>Αθηναϊκή φιλοξενία</span></div>
          <div className="home-photo-stamp" aria-hidden="true"><span>ΑΘΗΝΑ</span><span>EST.</span><strong>1987</strong></div>
        </div>
        <span className="home-side-note" aria-hidden="true">GOOD FOOD · GOOD COMPANY</span>
      </section>

      <section className="home-experiences" id="the-experience" aria-label="Choose your experience">
        <div className="home-section-heading">
          <p className="home-eyebrow">YOUR EVENING, YOUR WAY</p>
          <p>Where would you like to begin?</p>
        </div>
        <div className="home-experience-grid">
          {experiences.map(({ title, description, href, action, icon: Icon, className }) => (
            <Link className={`home-experience ${className}`} key={title} to={href}>
              <span className="home-experience-icon"><Icon aria-hidden="true" /></span>
              <span className="home-experience-content">
                <span className="home-experience-title">{title}</span>
                <span className="home-experience-description">{description}</span>
                <span className="home-experience-action">{action}<LuArrowUpRight aria-hidden="true" /></span>
              </span>
              <span className="home-experience-arrow" aria-hidden="true"><LuArrowUpRight /></span>
            </Link>
          ))}
        </div>
      </section>

      <footer className="home-footer"><span>Καλώς ήρθατε · Welcome to Athena</span><span>MADE WITH HEART, SERVED WITH FILOXENIA</span></footer>
    </main>
  );
}

export default Home;
