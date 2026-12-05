import { Link } from 'react-router';
import { APP_NAME } from '../../constants/labels.js';
import { ROUTES } from '../../constants/routes.js';
import styles from './Landing.module.css';

const FEATURES = [
  {
    title: 'Upload once',
    text: 'Drop in a PDF or DOCX CV. We extract your experience, education, skills and projects, and you review everything before it is saved.',
  },
  {
    title: 'Check ATS readiness',
    text: 'Paste a job description to see which keywords and skills you cover, what is missing, and how to phrase your experience more strongly.',
  },
  {
    title: 'Tailor for every role',
    text: 'Save a separate CV version for each job, applying only the suggestions you agree with. Nothing is invented on your behalf.',
  },
];

export default function Landing() {
  return (
    <main className={styles.page}>
      <section className={styles.hero}>
        <p className={styles.brand}>{APP_NAME}</p>
        <h1 className={styles.title}>
          Turn your CV into a profile that fits every job
        </h1>
        <p className={styles.lead}>
          Parse your CV, compare it with a job description and get an ATS
          readiness score with clear, honest suggestions.
        </p>
        <div className={styles.actions}>
          <Link className="button" to={ROUTES.signup}>
            Create a free account
          </Link>
          <Link className="button button-secondary" to={ROUTES.login}>
            Log in
          </Link>
        </div>
      </section>

      <section aria-labelledby="features-heading">
        <h2 id="features-heading" className={styles.featuresHeading}>
          How it works
        </h2>
        <ul className={styles.features}>
          {FEATURES.map(({ title, text }) => (
            <li key={title} className={styles.feature}>
              <h3>{title}</h3>
              <p>{text}</p>
            </li>
          ))}
        </ul>
      </section>
    </main>
  );
}
