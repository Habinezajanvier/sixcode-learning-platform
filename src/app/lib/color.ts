/**
 * A hex colour in its long form: `#111` → `#111111`. Production CSS is minified to the
 * short form, which Monaco rejects by throwing. Anything else is returned unchanged.
 */
export function fullHex(color: string) {
  return /^#[0-9a-f]{3,4}$/i.test(color)
    ? color.replace(/[0-9a-f]/gi, (digit) => digit + digit)
    : color;
}
