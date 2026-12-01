export function isBackdropClick(event: {
  target: unknown;
  currentTarget: unknown;
}): boolean {
  return event.target === event.currentTarget;
}
