const privatePatterns = [
  /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i,
  /(?:\+?1[\s.-]?)?(?:\(\d{3}\)|\d{3})[\s.-]\d{3}[\s.-]\d{4}\b/,
  /\+\d{1,3}(?:[\s().-]*\d){8,14}\b/,
  /\b\d{10}\b/,
  /\b\d{5}[\s.-]\d{5}\b/,
  /\b(?:home|mailing|street)\s+address\s*[:=]/i,
  /\b\d{1,6}\s+(?:[A-Za-z0-9.'-]+\s+){0,4}(?:street|st|road|rd|avenue|ave|boulevard|blvd|lane|ln|drive|dr|court|ct|way|place|pl|highway|hwy)\b\.?/i,
  /\b(?:apt|apartment|suite|unit)\s*#?\s*\d+[A-Z]?\b/i,
  /\b(?:zip|postal code)\s*[:#]?\s*\d{5}(?:-\d{4})?\b/i,
];

export function containsPrivateInformation(text: string): boolean {
  const withoutDoi = text.replace(/\bDOI:\s*\S+/gi, '');
  return privatePatterns.some((pattern) => pattern.test(withoutDoi));
}
