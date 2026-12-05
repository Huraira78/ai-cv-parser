import { useState } from 'react';
import styles from './ProfileForm.module.css';

// Field kinds: text = required string, optional = nullable string, long = nullable
// multi-line string, list = array of strings edited one per line.
const BASICS = [
  { key: 'name', label: 'Full name', kind: 'optional', autoComplete: 'name' },
  { key: 'summary', label: 'Professional summary', kind: 'long' },
  { key: 'skills', label: 'Skills (one per line)', kind: 'list' },
];

const CONTACT = [
  { key: 'email', label: 'Email', kind: 'optional', type: 'email' },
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
      { key: 'link', label: 'Link', kind: 'optional', type: 'url' },
    ],
  },
];

const isMultiline = (kind) => kind === 'long' || kind === 'list';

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

function Field({ id, field, value, onChange }) {
  const multiline = isMultiline(field.kind);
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
        type={multiline ? undefined : (field.type ?? 'text')}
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

/** Edits a full profile; reused by the Profile page and the CV upload review. */
export default function ProfileForm({
  profile,
  onSubmit,
  submitLabel,
  submitting,
}) {
  const [draft, setDraft] = useState(() => convertProfile(profile, toDraft));

  const setValue = (key, value) =>
    setDraft((current) => ({ ...current, [key]: value }));
  const setContact = (key, value) =>
    setDraft((current) => ({
      ...current,
      contact: { ...current.contact, [key]: value },
    }));
  const setEntries = (section, update) =>
    setDraft((current) => ({
      ...current,
      [section]: update(current[section]),
    }));
  const setEntry = (section, index, key, value) =>
    setEntries(section, (list) =>
      list.map((entry, i) =>
        i === index ? { ...entry, [key]: value } : entry,
      ),
    );

  function handleSubmit(event) {
    event.preventDefault();
    onSubmit(convertProfile(draft, fromDraft));
  }

  return (
    <form className={styles.form} onSubmit={handleSubmit}>
      <fieldset className={styles.section}>
        <legend>About you</legend>
        {BASICS.map((field) => (
          <Field
            key={field.key}
            id={field.key}
            field={field}
            value={draft[field.key]}
            onChange={(value) => setValue(field.key, value)}
          />
        ))}
      </fieldset>

      <fieldset className={styles.section}>
        <legend>Contact</legend>
        <div className={styles.grid}>
          {CONTACT.map((field) => (
            <Field
              key={field.key}
              id={`contact-${field.key}`}
              field={field}
              value={draft.contact[field.key]}
              onChange={(value) => setContact(field.key, value)}
            />
          ))}
        </div>
      </fieldset>

      {ENTRY_SECTIONS.map((section) => (
        <fieldset key={section.key} className={styles.section}>
          <legend>{section.title}</legend>
          {draft[section.key].map((entry, index) => (
            <div key={index} className={styles.entry}>
              <div className={styles.grid}>
                {section.fields.map((field) => (
                  <Field
                    key={field.key}
                    id={`${section.key}-${index}-${field.key}`}
                    field={field}
                    value={entry[field.key]}
                    onChange={(value) =>
                      setEntry(section.key, index, field.key, value)
                    }
                  />
                ))}
              </div>
              <button
                type="button"
                className="button button-secondary"
                aria-label={`Remove ${section.noun} ${index + 1}`}
                onClick={() =>
                  setEntries(section.key, (list) =>
                    list.filter((_, i) => i !== index),
                  )
                }
              >
                Remove
              </button>
            </div>
          ))}
          <button
            type="button"
            className="button button-secondary"
            onClick={() =>
              setEntries(section.key, (list) => [
                ...list,
                convertFields(section.fields, undefined, toDraft),
              ])
            }
          >
            Add {section.noun}
          </button>
        </fieldset>
      ))}

      <p className={styles.hint}>Fields marked * are required.</p>
      <button type="submit" className="button" disabled={submitting}>
        {submitLabel}
      </button>
    </form>
  );
}
