import styles from './CvDocument.module.css';

const dates = (entry) =>
  [entry.startDate, entry.endDate].filter(Boolean).join(' – ');
const joined = (parts, separator = ' · ') =>
  parts.filter(Boolean).join(separator);

function Section({ title, children }) {
  return (
    <section className={styles.section}>
      <h2>{title}</h2>
      {children}
    </section>
  );
}

function Entry({ heading, when, meta, children }) {
  return (
    <div className={styles.entry}>
      <p className={styles.entryHead}>
        <strong>{heading}</strong>
        {when && <span>{when}</span>}
      </p>
      {meta && <p className={styles.meta}>{meta}</p>}
      {children}
    </div>
  );
}

// The printable CV, hidden on screen. Entries have no ids and the document is rebuilt
// for every download, so indexes are stable keys.
export default function CvDocument({ cv }) {
  const { contact } = cv;
  return (
    <article className={styles.cv}>
      {cv.name && <h1>{cv.name}</h1>}
      <p className={styles.contact}>
        {joined([
          contact.email,
          contact.phone,
          contact.location,
          ...contact.links,
        ])}
      </p>
      {cv.summary && (
        <Section title="Summary">
          <p>{cv.summary}</p>
        </Section>
      )}
      {cv.skills.length > 0 && (
        <Section title="Skills">
          <p>{joined(cv.skills)}</p>
        </Section>
      )}
      {cv.experience.length > 0 && (
        <Section title="Experience">
          {cv.experience.map((job, index) => (
            <Entry
              key={index}
              heading={joined([job.title, job.company], ' — ')}
              when={dates(job)}
              meta={job.location}
            >
              {job.highlights.length > 0 && (
                <ul>
                  {job.highlights.map((highlight, i) => (
                    <li key={i}>{highlight}</li>
                  ))}
                </ul>
              )}
            </Entry>
          ))}
        </Section>
      )}
      {cv.education.length > 0 && (
        <Section title="Education">
          {cv.education.map((entry, index) => (
            <Entry
              key={index}
              heading={entry.institution}
              when={dates(entry)}
              meta={joined([entry.degree, entry.field], ', ')}
            >
              {entry.details && <p>{entry.details}</p>}
            </Entry>
          ))}
        </Section>
      )}
      {cv.projects.length > 0 && (
        <Section title="Projects">
          {cv.projects.map((project, index) => (
            <Entry
              key={index}
              heading={project.name}
              meta={joined([joined(project.technologies, ', '), project.link])}
            >
              {project.description && <p>{project.description}</p>}
            </Entry>
          ))}
        </Section>
      )}
    </article>
  );
}
