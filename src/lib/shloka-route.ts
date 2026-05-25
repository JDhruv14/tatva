export function parseShlokaRouteId(id: string) {
  const match = id.match(/^([a-z]+)-(\d+)-(\d+)-(\d+)$/);

  if (!match) {
    return null;
  }

  const [, bookCode, sectionPart, chapterPart, shlokaPart] = match;
  const sectionNumber = Number(sectionPart);
  const chapterNumber = Number(chapterPart);
  const shlokaNumber = Number(shlokaPart);

  if (
    !bookCode ||
    Number.isNaN(sectionNumber) ||
    Number.isNaN(chapterNumber) ||
    Number.isNaN(shlokaNumber)
  ) {
    return null;
  }

  return {
    bookCode,
    sectionNumber,
    chapterNumber,
    shlokaNumber,
    canonicalId: `${bookCode}-${sectionNumber}-${chapterNumber}-1`,
  };
}

export function getCanonicalShlokaPath(pathname: string): string | null {
  const match = pathname.match(/^\/shlokas\/([a-z]+-\d+-\d+-\d+)$/);

  if (!match) {
    return null;
  }

  const parsed = parseShlokaRouteId(match[1]);

  if (!parsed || parsed.shlokaNumber === 1) {
    return null;
  }

  return `/shlokas/${parsed.canonicalId}`;
}
