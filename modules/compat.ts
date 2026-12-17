/* Hamur 0.3.1: `hamur generate` takes any `<script type="module"` on a script-free page for its
   own entry and fails with HAMUR_E1415, as the page has no payload. It looks for that exact
   text, so a page script that names its type last gets through. */
export function pageScript<T extends { type: string }>({ type, ...rest }: T) {
  return { ...rest, type }
}
