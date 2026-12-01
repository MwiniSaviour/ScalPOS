export function chooseToken(
  freshToken: string | null,
  connectionToken: string | null | undefined,
): string | null {
  return freshToken || connectionToken || null;
}
