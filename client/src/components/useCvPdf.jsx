import { useState } from 'react';
import { createPortal, flushSync } from 'react-dom';
import CvDocument from './CvDocument.jsx';

const PLACEHOLDER = /\[[^\]]+\]/;
const PLACEHOLDER_WARNING =
  'Your CV still has placeholders like [add …]. Download it anyway?';

/**
 * Downloads a CV (Profile shape) as a PDF through the browser's print dialog ("Save as PDF"):
 * real, selectable text in any language, with no PDF library. Render `pdf` somewhere on the page.
 */
export function useCvPdf() {
  const [cv, setCv] = useState(null);

  function download(next) {
    if (PLACEHOLDER.test(JSON.stringify(next))) {
      if (!window.confirm(PLACEHOLDER_WARNING)) return;
    }
    // Rendered synchronously, so the document exists before the dialog opens.
    flushSync(() => setCv(next));
    const pageTitle = document.title;
    document.title = next.name ? `${next.name} CV` : 'CV'; // the suggested file name
    window.addEventListener(
      'afterprint',
      () => {
        document.title = pageTitle;
        setCv(null);
      },
      { once: true },
    );
    window.print();
  }

  return {
    download,
    pdf: cv && createPortal(<CvDocument cv={cv} />, document.body),
  };
}
