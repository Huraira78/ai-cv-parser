import { Link } from 'react-router';
import Icon from '../../components/Icon.jsx';
import Logo from '../../components/Logo.jsx';
import { APP_NAME, ATS_LABEL } from '../../constants/labels.js';
import {
  ATS_MAX_SCORE,
  MAX_UPLOAD_MB,
  MAX_VERSIONS_PER_USER,
} from '../../constants/limits.js';
import { ROUTES } from '../../constants/routes.js';
import styles from './Landing.module.css';

const FACTS = [
  { value: 'PDF & DOCX', label: 'CV formats' },
  { value: `${MAX_UPLOAD_MB} MB`, label: 'Max file size' },
  { value: `0–${ATS_MAX_SCORE}`, label: 'ATS readiness score' },
  { value: MAX_VERSIONS_PER_USER, label: 'Tailored versions' },
];

const FEATURES = [
  {
    icon: 'upload',
    title: 'Upload once',
    text: 'Drop in a PDF or DOCX. We extract your experience, education, skills and projects in seconds.',
  },
  {
    icon: 'review',
    title: 'You stay in control',
    text: 'Review and correct every extracted field. Nothing is saved until you confirm it.',
  },
  {
    icon: 'score',
    title: 'ATS readiness score',
    text: 'A transparent score out of 100 for keywords, relevant skills, and sections and formatting.',
  },
  {
    icon: 'spark',
    title: 'Honest AI suggestions',
    text: 'Concrete rewording ideas for the job. Facts you have not given become [placeholders], never inventions.',
  },
  {
    icon: 'layers',
    title: 'A version per job',
    text: `Keep up to ${MAX_VERSIONS_PER_USER} tailored CVs, each with its own job description and analysis.`,
  },
  {
    icon: 'shield',
    title: 'Private by default',
    text: 'Your original file is never stored, and your CV pages are hidden from search engines.',
  },
];

const STEPS = [
  {
    title: 'Upload your CV',
    text: `PDF or DOCX up to ${MAX_UPLOAD_MB} MB. We read it and fill in your profile.`,
  },
  {
    title: 'Paste a job description',
    text: 'See matched and missing keywords and your readiness score.',
  },
  {
    title: 'Save a tailored version',
    text: 'Apply the suggestions you agree with and keep it for that job.',
  },
];

const PROMISES = [
  'Your original file is read in memory and never stored.',
  'The AI never invents experience, skills, dates, employers or numbers.',
  'The score is calculated in code from the job, not guessed by the model.',
  'Private pages and CV data are never indexed by search engines.',
];

function Header() {
  return (
    <header className={styles.header}>
      <Logo />
      <nav aria-label="Main" className={styles.headerNav}>
        <a href="#features" className={styles.anchor}>
          Features
        </a>
        <a href="#how-it-works" className={styles.anchor}>
          How it works
        </a>
        <Link className="button button-secondary" to={ROUTES.login}>
          Log in
        </Link>
        <Link className="button" to={ROUTES.signup}>
          Get started
        </Link>
      </nav>
    </header>
  );
}

// A static sample of a result, shown as one image to assistive technology.
function Preview() {
  return (
    <div
      className={styles.preview}
      role="img"
      aria-label="Example result: ATS readiness 82 out of 100, with matched and missing keywords and a suggestion"
    >
      <div className={styles.previewTop}>
        <div className="score-ring" style={{ '--score': 82 }}>
          82
        </div>
        <div>
          <p className={styles.previewRole}>Backend Engineer</p>
          <p className={styles.previewMeta}>ATS readiness · sample</p>
          <div className={styles.bars}>
            <span style={{ '--fill': '84%' }} />
            <span style={{ '--fill': '90%' }} />
            <span style={{ '--fill': '70%' }} />
          </div>
        </div>
      </div>
      <div className={styles.chips}>
        <span className={styles.chipOk}>✓ Node.js</span>
        <span className={styles.chipOk}>✓ MongoDB</span>
        <span className={styles.chipOk}>✓ Docker</span>
        <span className={styles.chipMissing}>+ Kubernetes</span>
        <span className={styles.chipMissing}>+ GraphQL</span>
      </div>
      <p className={styles.previewTip}>
        <Icon name="spark" />
        Built REST APIs that cut response time by [add the % improvement].
      </p>
    </div>
  );
}

function Hero() {
  return (
    <section className={styles.hero} aria-labelledby="hero-heading">
      <div className={styles.heroText}>
        <p className={styles.eyebrow}>AI CV analysis · honest by design</p>
        <h1 id="hero-heading" className={styles.title}>
          Turn your CV into a profile that{' '}
          <span className={styles.gradientText}>fits every job</span>
        </h1>
        <p className={styles.lead}>
          Parse your CV, compare it with any job description and get an ATS
          readiness score with clear suggestions you can trust.
        </p>
        <div className={styles.actions}>
          <Link className="button" to={ROUTES.signup}>
            Create a free account
          </Link>
          <a className="button button-secondary" href="#how-it-works">
            See how it works
          </a>
        </div>
      </div>
      <Preview />
    </section>
  );
}

function Features() {
  return (
    <section
      id="features"
      className={styles.section}
      aria-labelledby="features-heading"
    >
      <p className={styles.kicker}>Features</p>
      <h2 id="features-heading" className={styles.sectionTitle}>
        Everything you need to tailor your CV
      </h2>
      <ul className={styles.features}>
        {FEATURES.map(({ icon, title, text }) => (
          <li key={title} className={`card ${styles.feature}`}>
            <span className={styles.iconBubble}>
              <Icon name={icon} />
            </span>
            <h3>{title}</h3>
            <p>{text}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}

function Steps() {
  return (
    <section
      id="how-it-works"
      className={styles.section}
      aria-labelledby="steps-heading"
    >
      <p className={styles.kicker}>How it works</p>
      <h2 id="steps-heading" className={styles.sectionTitle}>
        From CV to tailored application in three steps
      </h2>
      <ol className={styles.steps}>
        {STEPS.map(({ title, text }) => (
          <li key={title} className={styles.step}>
            <h3>{title}</h3>
            <p>{text}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}

function Promises() {
  return (
    <section
      className={`card ${styles.promises}`}
      aria-labelledby="promises-heading"
    >
      <div>
        <span className={styles.iconBubble}>
          <Icon name="shield" />
        </span>
        <h2 id="promises-heading">Your data, your words</h2>
        <p>We help you present what you have done, never invent it.</p>
      </div>
      <ul className={styles.checks}>
        {PROMISES.map((promise) => (
          <li key={promise}>{promise}</li>
        ))}
      </ul>
    </section>
  );
}

export default function Landing() {
  return (
    <div className={styles.page}>
      <Header />
      <main>
        <Hero />
        <ul className={styles.facts} aria-label="At a glance">
          {FACTS.map(({ value, label }) => (
            <li key={label}>
              <strong>{value}</strong>
              <span>{label}</span>
            </li>
          ))}
        </ul>
        <Features />
        <Steps />
        <Promises />
        <section className={styles.cta} aria-labelledby="cta-heading">
          <h2 id="cta-heading">Ready to tailor your next application?</h2>
          <Link className={styles.ctaButton} to={ROUTES.signup}>
            Get started for free
          </Link>
        </section>
      </main>
      <footer className={styles.footer}>
        <Logo />
        <p>
          © {new Date().getFullYear()} {APP_NAME}. {ATS_LABEL}.
        </p>
      </footer>
    </div>
  );
}
