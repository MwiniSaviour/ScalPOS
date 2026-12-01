export function chooseToken(
  freshToken: string | null,
  connectionToken: string | null | undefined,
): string | null {
  return freshToken || connectionToken || null;
}

export function refreshConnectionToken<T extends { access_token: string }>(
  connection: T | null,
  token: string | null | undefined,
): T | null {
  if (!connection || !token || connection.access_token === token) return connection;
  return { ...connection, access_token: token };
}
