import { useId } from 'react';
import {
  MAX_JOB_DESCRIPTION_CHARS,
  VERSION_TITLE_MAX_CHARS,
} from '../constants/limits.js';
import styles from './VersionDetails.module.css';

const FIELDS = [
  { key: 'title', label: 'Title', required: true },
  { key: 'targetRole', label: 'Target role' },
  { key: 'jobDescription', label: 'Job description', long: true },
];

/**
 * A CV version's own fields: { title, targetRole, jobDescription } (null shows as blank).
 * Used by the new-version form and inside the version editor's ProfileForm.
 */
export default function VersionDetails({ details, onChange }) {
  const idPrefix = useId();

  return (
    <fieldset className={`card ${styles.details}`}>
      <legend>This version</legend>
      {FIELDS.map(({ key, label, required, long }) => {
        const Input = long ? 'textarea' : 'input';
        return (
          <div key={key} className={styles.field}>
            <label htmlFor={`${idPrefix}-${key}`}>
              {label}
              {required && <span aria-hidden="true"> *</span>}
            </label>
            <Input
              id={`${idPrefix}-${key}`}
              value={details[key] ?? ''}
              onChange={(event) =>
                onChange({ ...details, [key]: event.target.value })
              }
              maxLength={
                long ? MAX_JOB_DESCRIPTION_CHARS : VERSION_TITLE_MAX_CHARS
              }
              rows={long ? 8 : undefined}
              required={required}
            />
          </div>
        );
      })}
    </fieldset>
  );
}
