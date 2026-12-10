import Link from "next/link";
import Script from "next/script";
import Nav from "@components/layout/Nav";
import AppPreview from "@components/marketing/AppPreview";
import HeroCards from "@components/marketing/HeroCards";
import EditorMock from "@components/marketing/EditorMock";
import SignInButton from "@components/auth/SignInButton";
import Icon from "@components/ui/Icon";

const FEATURES = [
  {
    icon: "pen",
    color: "note_yellow",
    title: "Write in seconds",
    text: "Open a note and write what is on your mind. It stays until you delete it.",
  },
  {
    icon: "palette",
    color: "note_teal",
    title: "Sort by color",
    text: "Make your own categories, like Ideas or Urgent, give each one a color, then filter your list by them.",
  },
  {
    icon: "lock",
    color: "note_purple",
    title: "Yours alone",
    text: "Every note belongs to your Google account. Nobody else can open it.",
  },
];

const ANATOMY = [
  { title: "A category tag", text: "Name it whatever you like: Urgent, Ideas, Groceries." },
  { title: "A title and a thought", text: "Short or long. There is nothing to format." },
  { title: "The note's color", text: "Pick one of ten. It is how you find the note later." },
  { title: "Private by default", text: "Only you can see it. No sharing, no feeds." },
];

export default function HomePage() {
  return (
    <>
      <Nav />

      <main id="main">
        <section id="top" className="home_hero">
          <div className="wrap home_hero_inner">
            <div className="home_hero_top">
              <div className="hero-text home_hero_copy" data-enter>
                <h1 className="home_title">
                  A note app for thoughts <mark className="home_highlight">worth keeping.</mark>
                </h1>
                <p className="home_tagline">
                  Write it down, give it a color, find it again. No folders, no feeds, and nobody else reading over
                  your shoulder.
                </p>
                <div className="home_cta_row">
                  <Link href="/notes" className="home_cta">
                    Start writing
                    <Icon name="arrow" strokeWidth={2.2} />
                  </Link>
                  <a href="#how" className="home_cta_secondary">See how it works</a>
                </div>
                <p className="home_fineprint">Free, with a Google account.</p>
              </div>

              <HeroCards />
            </div>

            <div className="home_preview_wrap">
              <AppPreview />
            </div>

            <ul className="home_points">
              {FEATURES.map((feature) => (
                <li key={feature.title} className="home_point">
                  <span className={`home_point_icon ${feature.color}`} aria-hidden="true">
                    <Icon name={feature.icon} size={18} />
                  </span>
                  <h2 className="home_point_title">{feature.title}</h2>
                  <p className="home_point_text">{feature.text}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section id="how" className="home_how">
          <div className="wrap home_split home_how_inner">
            <div className="home_how_copy">
              <h2 className="home_h2">
                One note. <span className="home_h2_accent">Nothing extra.</span>
              </h2>
              <p className="home_how_text">Every note has the same four parts. That is the whole app.</p>
              <ol className="home_features">
                {ANATOMY.map((part, index) => (
                  <li key={part.title} className="home_feature">
                    <span className="home_feature_num" aria-hidden="true">{index + 1}</span>
                    <div className="home_feature_copy">
                      <h3 className="home_feature_title">{part.title}</h3>
                      <p className="home_feature_text">{part.text}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>
            <div className="home_how_visual">
              <EditorMock />
            </div>
          </div>
        </section>
      </main>

      <footer id="story" className="closing home_closing">
        <div className="wrap home_closing_inner">
          <div className="home_split home_close">
            <div className="home_story_art_wrap">
              <div className="home_story_art" data-ui role="img" aria-label="思い出す, omoidasu: to remember">
                <div className="home_story_card home_story_card_back" />
                <div className="home_story_card home_story_card_mid" />
                <div className="home_story_card home_story_card_front">
                  <span className="home_story_tape" aria-hidden="true" />
                  <div className="home_story_word" aria-hidden="true">
                    <span lang="ja" className="home_story_kanji">思い出す</span>
                    <span className="home_story_romaji">omoidasu</span>
                  </div>
                </div>
              </div>
            </div>
            <div className="home_story_copy">
              <h2 className="home_story_title" data-moment="liquid-type">
                Omoi means to <mark className="home_highlight">remember.</mark>
              </h2>
              <p className="home_story_text">
                Omoi comes from the Japanese word <em>omoidasu</em>: to remember, or to bring something back
                to mind. It is a private notebook for the thoughts you do not want to lose.
              </p>
              <SignInButton className="home_cta home_close_cta" callbackUrl="/notes">
                Start writing
                <Icon name="arrow" strokeWidth={2.2} />
              </SignInButton>
            </div>
          </div>
          <div className="home_footer_inner">
            <span className="home_footer_text">
              <span className="home_footer_brand">Omoi</span>
              A notebook for remembering. © {new Date().getFullYear()}
            </span>
            <nav className="home_footer_links" aria-label="Footer">
              <a href="#top">Top</a>
              <a href="#how">How notes work</a>
              <a href="#story">The name</a>
              <Link href="/notes">My notes</Link>
            </nav>
          </div>
        </div>
      </footer>
      {/* Loads the dealt moment (liquid-type on the closing headline) */}
      <Script src="/assets/moments/moments.js" type="module" strategy="afterInteractive" />
    </>
  );
}
