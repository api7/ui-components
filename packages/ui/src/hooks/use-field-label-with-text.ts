'use client';

import { useId, useLayoutEffect, useRef, useState } from 'react';

/**
 * Names a button that sits inside a field so that its accessible name is the field label followed by
 * the button's own visible text.
 *
 * Base UI's Field.Control labels its control with the field label alone, which is right for an input
 * but leaves the visible text of a button out of its accessible name, and WCAG 2.5.3 (Label in Name)
 * and axe's label-content-name-mismatch require that text to be part of it. The id of the label is
 * generated inside Base UI, so it is read back from the label element the browser associates with the
 * button. The label and the button mount in the same commit and the label id lasts as long as the
 * field, so one read is enough.
 *
 * Put `ref` on the button, `textId` on the element that wraps the visible text, and pass
 * `labelledBy` as the button's `aria-labelledby`. Outside a field `labelledBy` is `undefined` and the
 * button is named by its text. A `labelledBy` the caller supplies is returned untouched.
 */
export function useFieldLabelWithText(ariaLabelledby?: string) {
  const ref = useRef<HTMLButtonElement | null>(null);
  const textId = useId();
  const [labelId, setLabelId] = useState<string>();
  useLayoutEffect(() => {
    setLabelId(ref.current?.labels?.[0]?.id || undefined);
  }, []);
  return { ref, textId, labelledBy: ariaLabelledby ?? (labelId ? `${labelId} ${textId}` : undefined) };
}
