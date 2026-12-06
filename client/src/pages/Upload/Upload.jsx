import { useEffect, useId, useRef, useState } from 'react';
import { useNavigate } from 'react-router';
import { toast } from 'sonner';
import { uploadCv } from '../../api/cv.js';
import { saveProfile } from '../../api/profile.js';
import Icon from '../../components/Icon.jsx';
import ProfileForm from '../../components/ProfileForm.jsx';
import { pageTitle } from '../../constants/labels.js';
import {
  ACCEPTED_CV_EXTENSIONS,
  MAX_UPLOAD_BYTES,
  MAX_UPLOAD_MB,
} from '../../constants/limits.js';
import { ROUTES } from '../../constants/routes.js';
import styles from './Upload.module.css';

// Instant feedback only; the server checks extension, MIME type and size again.
function fileProblem(file) {
  if (!file) return 'Choose a PDF or DOCX file to upload.';
  const name = file.name.toLowerCase();
  if (!ACCEPTED_CV_EXTENSIONS.some((ext) => name.endsWith(ext))) {
    return 'Only PDF and DOCX files are accepted.';
  }
  if (file.size > MAX_UPLOAD_BYTES) {
    return `The file is larger than ${MAX_UPLOAD_MB} MB.`;
  }
  return '';
}

function UploadForm({ onParsed }) {
  const inputId = useId();
  const [file, setFile] = useState(null);
  const [reading, setReading] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    const problem = fileProblem(file);
    if (problem) {
      toast.error(problem);
      return;
    }
    setReading(true);
    try {
      onParsed(await uploadCv(file));
      toast.success('Your CV was read. Check the details below.');
    } catch (err) {
      toast.error(err.message);
      setReading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="card">
      <div className={styles.dropzone}>
        <span className={styles.icon}>
          <Icon name="upload" />
        </span>
        <label htmlFor={inputId} className={styles.label}>
          Choose your CV file
        </label>
        <p id={`${inputId}-hint`} className={styles.hint}>
          PDF or DOCX, up to {MAX_UPLOAD_MB} MB. The file itself is never
          stored.
        </p>
        <input
          id={inputId}
          type="file"
          className={styles.file}
          accept={ACCEPTED_CV_EXTENSIONS.join(',')}
          aria-describedby={`${inputId}-hint`}
          onChange={(event) => setFile(event.target.files[0] ?? null)}
          disabled={reading}
        />
      </div>
      <div className={styles.actions}>
        <button type="submit" className="button" disabled={reading}>
          {reading ? 'Reading your CV…' : 'Read my CV'}
        </button>
      </div>
      {reading && (
        <p role="status" className={styles.hint}>
          Extracting your details. This can take up to a minute.
        </p>
      )}
    </form>
  );
}

function Review({ draft, onRestart }) {
  const navigate = useNavigate();
  const headingRef = useRef(null);
  const [saving, setSaving] = useState(false);

  // Move focus to the new step so keyboard and screen-reader users land on it.
  useEffect(() => headingRef.current?.focus(), []);

  async function handleSave(profile) {
    setSaving(true);
    try {
      await saveProfile(profile);
      toast.success('Profile saved.');
      navigate(ROUTES.profile);
    } catch (err) {
      toast.error(err.message);
      setSaving(false);
    }
  }

  return (
    <>
      <h2 ref={headingRef} tabIndex={-1}>
        Check the extracted details
      </h2>
      <div className={styles.notice}>
        <p>
          Correct anything that is wrong or missing and replace any [bracketed
          placeholders]. Nothing is saved until you confirm, and saving replaces
          your current profile.
        </p>
        {draft.truncated && (
          <p>
            Your CV was long, so only its first part was read. Add anything
            missing below.
          </p>
        )}
      </div>
      <ProfileForm
        profile={draft.profile}
        onSubmit={handleSave}
        submitLabel={saving ? 'Saving…' : 'Save to my profile'}
        submitting={saving}
      />
      <button
        type="button"
        className={`button button-secondary ${styles.restart}`}
        onClick={onRestart}
        disabled={saving}
      >
        Upload a different file
      </button>
    </>
  );
}

export default function Upload() {
  const [draft, setDraft] = useState(null);

  return (
    <section aria-labelledby="upload-heading">
      <title>{pageTitle('Upload CV')}</title>
      <h1 id="upload-heading">Upload your CV</h1>
      <p className={styles.intro}>
        We read your CV and fill in your profile for you to review.
      </p>
      {draft ? (
        <Review draft={draft} onRestart={() => setDraft(null)} />
      ) : (
        <UploadForm onParsed={setDraft} />
      )}
    </section>
  );
}
