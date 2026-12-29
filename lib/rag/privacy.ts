const privatePatterns = [
  /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i,
  /(?:\+?\d{1,3}[\s.-]?)?(?:\(\d{3}\)|\d{3})[\s.-]\d{3}[\s.-]\d{4}/,
  /\+\d{1,3}(?:[\s().-]*\d){8,14}/,
  /\b\d{5}[\s.-]\d{5}\b/,
  /\b(?:street|st\.|road|rd\.|avenue|ave\.|apartment|apt\.|suite|zip code|postal code)\b/i,
  /\b(?:College Park,\s*MD|Bangalore,\s*(?:India|Karnataka))\b/i,
  /\bhttps?:\/\/\S+/i,
];

export function containsPrivateInformation(text: string): boolean {
  const withoutDoi = text.replace(/\bDOI:\s*\S+/gi, '');
  return privatePatterns.some((pattern) => pattern.test(withoutDoi));
}

export function isPrivateCvLine(line: string): boolean {
  return containsPrivateInformation(line) || /\bhttps?:\/\/\S+/i.test(line);
}
