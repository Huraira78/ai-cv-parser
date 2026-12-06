import { useId, useState } from 'react';
import styles from './ProfileForm.module.css';

// Field kinds: text = required string, optional = nullable string, long = nullable
// multi-line string, list = array of strings edited one per line.
// Email and link stay plain text: CVs often hold values like "github.com/ada" that strict
// browser validation would reject, blocking the whole save.
const BASICS = [
  { key: 'name', label: 'Full name', kind: 'optional', autoComplete: 'name' },
  { key: 'summary', label: 'Professional summary', kind: 'long' },
  { key: 'skills', label: 'Skills (one per line)', kind: 'list' },
];

const CONTACT = [
  { key: 'email', label: 'Email', kind: 'optional', autoComplete: 'email' },
  { key: 'phone', label: 'Phone', kind: 'optional', type: 'tel' },
  { key: 'location', label: 'Location', kind: 'optional' },
  { key: 'links', label: 'Links (one per line)', kind: 'list' },
];

const DATES = [
  { key: 'startDate', label: 'Start', kind: 'optional', hint: 'e.g. Jan 2021' },
  { key: 'endDate', label: 'End', kind: 'optional', hint: 'e.g. Present' },
];

const ENTRY_SECTIONS = [
  {
    key: 'experience',
    title: 'Experience',
    noun: 'experience',
    fields: [
      { key: 'title', label: 'Job title', kind: 'text' },
      { key: 'company', label: 'Company', kind: 'text' },
      { key: 'location', label: 'Location', kind: 'optional' },
      ...DATES,
      { key: 'highlights', label: 'Highlights (one per line)', kind: 'list' },
    ],
  },
  {
    key: 'education',
    title: 'Education',
    noun: 'education',
    fields: [
      { key: 'institution', label: 'Institution', kind: 'text' },
      { key: 'degree', label: 'Degree', kind: 'optional' },
      { key: 'field', label: 'Field of study', kind: 'optional' },
      ...DATES,
      { key: 'details', label: 'Details', kind: 'long' },
    ],
  },
  {
    key: 'projects',
    title: 'Projects',
    noun: 'project',
    fields: [
      { key: 'name', label: 'Project name', kind: 'text' },
      { key: 'description', label: 'Description', kind: 'long' },
      {
        key: 'technologies',
        label: 'Technologies (one per line)',
        kind: 'list',
      },
      { key: 'link', label: 'Link', kind: 'optional' },
    ],
  },
];

function toDraft(kind, value) {
  return kind === 'list' ? (value ?? []).join('\n') : (value ?? '');
}

function fromDraft(kind, value) {
  if (kind === 'list') {
    return value
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean);
  }
  const trimmed = value.trim();
  return kind === 'text' ? trimmed : trimmed || null;
}

// Only configured keys are copied, so the draft-only entry `id` never reaches the profile.
function convertFields(fields, source, convert) {
  return Object.fromEntries(
    fields.map(({ key, kind }) => [key, convert(kind, source?.[key])]),
  );
}

// One walk over the shape serves both directions: profile → form draft, and draft → profile.
function convertProfile(source, convert) {
  return {
    ...convertFields(BASICS, source, convert),
    contact: convertFields(CONTACT, source?.contact, convert),
    ...Object.fromEntries(
      ENTRY_SECTIONS.map(({ key, fields }) => [
        key,
        (source?.[key] ?? []).map((entry) =>
          convertFields(fields, entry, convert),
        ),
      ]),
    ),
  };
}

// Draft entries carry a stable id so removing one never moves focus or ids onto another.
const withId = (entry) => ({ ...entry, id: crypto.randomUUID() });

function createDraft(profile) {
  const draft = convertProfile(profile, toDraft);
  for (const { key } of ENTRY_SECTIONS) draft[key] = draft[key].map(withId);
  return draft;
}

function Field({ id, field, value, onChange }) {
  const multiline = field.kind === 'long' || field.kind === 'list';
  const Control = multiline ? 'textarea' : 'input';
  const hintId = field.hint ? `${id}-hint` : undefined;
  return (
    <div className={styles.field}>
      <label htmlFor={id}>
        {field.label}
        {field.kind === 'text' && <span aria-hidden="true"> *</span>}
      </label>
      <Control
        id={id}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        type={field.type}
        rows={multiline ? 4 : undefined}
        required={field.kind === 'text'}
        autoComplete={field.autoComplete ?? 'off'}
        aria-describedby={hintId}
      />
      {hintId && (
        <span id={hintId} className={styles.hint}>
          {field.hint}
        </span>
      )}
    </div>
  );
}

function FieldGroup({ idPrefix, fields, values, onChange }) {
  return fields.map((field) => (
    <Field
      key={field.key}
      id={`${idPrefix}-${field.key}`}
      field={field}
      value={values[field.key]}
      onChange={(value) => onChange(field.key, value)}
    />
  ));
}

function EntrySection({ idPrefix, section, entries, onChange }) {
  const update = (id, key, value) =>
    onChange((list) =>
      list.map((entry) =>
        entry.id === id ? { ...entry, [key]: value } : entry,
      ),
    );
  const add = () =>
    onChange((list) => [
      ...list,
      withId(convertFields(section.fields, undefined, toDraft)),
    ]);
  const remove = (id) => onChange((list) => list.filter((e) => e.id !== id));

  return (
    <fieldset className={`card ${styles.section}`}>
      <legend>{section.title}</legend>
      {entries.map((entry, index) => (
        <div key={entry.id} className={styles.entry}>
          <div className={styles.grid}>
            <FieldGroup
              idPrefix={`${idPrefix}-${entry.id}`}
              fields={section.fields}
              values={entry}
              onChange={(key, value) => update(entry.id, key, value)}
            />
          </div>
          <button
            type="button"
            className="button button-danger"
            aria-label={`Remove ${section.noun} ${index + 1}`}
            onClick={() => remove(entry.id)}
          >
            Remove
          </button>
        </div>
      ))}
      <button
        type="button"
        className={`button button-secondary ${styles.add}`}
        onClick={add}
      >
        + Add {section.noun}
      </button>
    </fieldset>
  );
}

/**
 * Edits a full profile; reused by the Profile page, the CV upload review and CV versions.
 * `children` render first inside the same form (e.g. a version's own fields).
 */
export default function ProfileForm({
  profile,
  onSubmit,
  submitLabel,
  submitting,
  children,
}) {
  const idPrefix = useId();
  const [draft, setDraft] = useState(() => createDraft(profile));
  const setPart = (key, update) =>
    setDraft((current) => ({ ...current, [key]: update(current[key]) }));

  function handleSubmit(event) {
    event.preventDefault();
    onSubmit(convertProfile(draft, fromDraft));
  }

  return (
    <form className={styles.form} onSubmit={handleSubmit}>
      {children}
      <fieldset className={`card ${styles.section}`}>
        <legend>About you</legend>
        <FieldGroup
          idPrefix={idPrefix}
          fields={BASICS}
          values={draft}
          onChange={(key, value) => setPart(key, () => value)}
        />
      </fieldset>
      <fieldset className={`card ${styles.section}`}>
        <legend>Contact</legend>
        <div className={styles.grid}>
          <FieldGroup
            idPrefix={`${idPrefix}-contact`}
            fields={CONTACT}
            values={draft.contact}
            onChange={(key, value) =>
              setPart('contact', (contact) => ({ ...contact, [key]: value }))
            }
          />
        </div>
      </fieldset>
      {ENTRY_SECTIONS.map((section) => (
        <EntrySection
          key={section.key}
          idPrefix={`${idPrefix}-${section.key}`}
          section={section}
          entries={draft[section.key]}
          onChange={(update) => setPart(section.key, update)}
        />
      ))}
      <div className={styles.actions}>
        <button type="submit" className="button" disabled={submitting}>
          {submitLabel}
        </button>
        <p className={styles.hint}>Fields marked * are required.</p>
      </div>
    </form>
  );
}
