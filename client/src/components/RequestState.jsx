import { LOADING_LABEL } from '../constants/labels.js';
import styles from './RequestState.module.css';

/** Shows a page's loading state or the error that stopped it loading; action results use toasts. */
export default function RequestState({ loading = false, error = '' }) {
  if (loading) {
    return (
      <p role="status" className={styles.status}>
        <span className={styles.spinner} aria-hidden="true" />
        {LOADING_LABEL}
      </p>
    );
  }
  if (error) {
    return (
      <p role="alert" className={styles.error}>
        {error}
      </p>
    );
  }
  return null;
}
