import { indentRange } from '@codemirror/language';
import type { EditorView } from '@codemirror/view';

/**
 * Re-indents every line in the active CodeMirror document using the
 * language's indentation grammar (zero extra formatter bundle required).
 */
export function autoIndentDocument(view: EditorView): boolean {
  const { state } = view;
  const changes = indentRange(state, 0, state.doc.length);
  if (changes.empty) {
    return false;
  }
  view.dispatch({ changes, scrollIntoView: false });
  return true;
}
