export function selectImageForSave(input: {
  image: string | null | undefined;
  linkValue: string | null | undefined;
  linkEdited: boolean;
}): string | null {
  const image = (input.image ?? "").trim();
  const link = (input.linkValue ?? "").trim();

  if (input.linkEdited) return link || image || null;
  return image || link || null;
}
