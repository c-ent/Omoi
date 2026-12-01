import Link from "next/link";
import Script from "next/script";
import Nav from "@components/layout/Nav";
import HeroNotes from "@components/marketing/HeroNotes";
import SignInButton from "@components/auth/SignInButton";
import Icon from "@components/ui/Icon";

const FEATURES = [
  {
    title: "Write a note in one tap",
    text: "Open a note and write what is on your mind. It stays until you delete it.",
  },
  {
    title: "Sort notes by category",
    text: "Make your own categories, like Ideas or Urgent, give each one a color, then filter your list by them.",
  },
  {
    title: "Notes only you can open",
    text: "Every note belongs to your Google account. Nobody else can open it.",
  },
];

// Mirrors NOTE_COLOR_KEYS in lib/note-validation.js (not imported: that module pulls in mongoose)
const SWATCHES = ["yellow", "red", "blue", "green", "purple", "pink", "orange", "teal", "lime", "gray"];

function EditorMock() {
  return (
    <div className="home_editor note_red" data-ui aria-hidden="true">
      <span className="home_editor_label">Urgent</span>
      <span className="home_editor_title">Dentist</span>
      <span className="home_editor_body">
        Call before 5 to move Thursday&apos;s appointment. Ask if they have anything next week.
      </span>
      <div className="home_editor_swatches">
        {SWATCHES.map((c) => (
          <span key={c} className={`home_swatch note_${c}${c === "red" ? " home_swatch_on" : ""}`} />
        ))}
      </div>
      <span className="home_editor_foot">
        <Icon name="lock" size={14} />
        Only you can see this note
      </span>
    </div>
  );
}

export default function HomePage() {
  return (
    <>
      <Nav />

      <main id="main">
        <section id="top" className="home_hero">
          <div className="wrap">
            <div className="hero-text home_split" data-enter>
              <div className="home_hero_copy">
                <h1 className="home_title">A note app for thoughts worth keeping.</h1>
                <p className="home_tagline">
                  Omoi is a notebook for the ideas that show up at odd hours. Write them down, sort them into
                  categories you name and color yourself, and pick up where you left off.
                </p>
                <div className="home_cta_row">
                  <Link href="/notes" className="home_cta">
                    Start writing
                    <Icon name="arrow" strokeWidth={2.2} />
                  </Link>
                  <a href="#how" className="home_cta_secondary">See how notes work</a>
                </div>
                <p className="home_fineprint">Free, with a Google account.</p>
              </div>

              <div className="home_mock_wrap">
                <HeroNotes />
              </div>
            </div>
          </div>
        </section>

        <section id="how" className="home_how">
          <div className="wrap home_split home_how_inner">
            <div className="home_how_copy">
              <h2 className="home_h2">One list of notes, nothing else.</h2>
              <p className="home_how_text">
                No folders, feeds or shared spaces.
              </p>
              <ul className="home_features">
                {FEATURES.map((feature) => (
                  <li key={feature.title} className="home_feature">
                    <h3 className="home_feature_title">{feature.title}</h3>
                    <p className="home_feature_text">{feature.text}</p>
                  </li>
                ))}
              </ul>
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
            <div className="home_story_copy">
              <h2 className="home_story_title" data-moment="liquid-type">Omoi means to remember.</h2>
              <p className="home_story_text">
                Omoi comes from the Japanese word <em>omoidasu</em>: to remember, or to bring something back
                to mind. It is a private notebook for the thoughts you do not want to lose.
              </p>
              <p className="home_story_text">Write it down before it slips away.</p>
              <SignInButton className="home_cta home_close_cta" callbackUrl="/notes">
                Start writing
                <Icon name="arrow" strokeWidth={2.2} />
              </SignInButton>
            </div>
            <div className="home_story_art_wrap">
              <div className="home_story_art" data-ui role="img" aria-label="思い出す, omoidasu: to remember">
                <div className="home_story_back" />
                <div className="home_story_front" />
                <div className="home_story_word" aria-hidden="true">
                  <span lang="ja" className="home_story_kanji">思い出す</span>
                  <span className="home_story_romaji">omoidasu</span>
                </div>
              </div>
            </div>
          </div>
          <div className="home_footer_inner">
            <span className="home_footer_brand">Omoi</span>
            <span className="home_footer_text">© {new Date().getFullYear()} Omoi. A notebook for remembering.</span>
          </div>
        </div>
      </footer>
      {/* Loads the dealt moment (liquid-type on the closing headline) */}
      <Script src="/assets/moments/moments.js" type="module" strategy="afterInteractive" />
    </>
  );
}
