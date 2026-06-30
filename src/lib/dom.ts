// True when the focused element is a field the user is typing into, so global
// keyboard shortcuts should stand down (no text input on the public site yet,
// but a good reflex for the upcoming admin/contact forms).
export function isFormField(el: EventTarget | null): boolean {
  const node = el as HTMLElement | null;
  if (!node) return false;
  const tag = node.tagName;
  return tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || node.isContentEditable === true;
}
