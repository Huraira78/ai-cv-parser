import { Link } from 'react-router';
import { APP_NAME } from '../constants/labels.js';
import { ROUTES } from '../constants/routes.js';
import styles from './Logo.module.css';

/** The app mark (same file as the favicon) and name, linking home. */
export default function Logo() {
  return (
    <Link to={ROUTES.home} className={styles.logo}>
      <img src="/logo.svg" alt="" width="36" height="36" />
      <span>{APP_NAME}</span>
    </Link>
  );
}
