import { LOADING_LABEL } from '../constants/labels.js';
import styles from './RequestState.module.css';

/** Shows a loading message or an error alert for a request; renders nothing otherwise. */
export default function RequestState({ loading = false, error = '' }) {
  if (loading) {
    return (
      <p role="status" className={styles.status}>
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
