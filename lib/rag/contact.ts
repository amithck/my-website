const contactPatterns = [
  /\b(?:what(?:'s| is)\s+)?(?:your|amith(?:'s)?)\s+e-?mail(?:\s+address)?\b[?.!,]*$/i,
  /\b(?:give|share|tell me|provide|send)\b.{0,40}\b(?:your|amith(?:'s)?)\s+e-?mail(?:\s+address)?\b/i,
  /\b(?:how|where)\s+(?:can|could|do|should|would)\s+i\s+(?:contact|reach|email)\b/i,
  /\b(?:contact|reach|email)\s+(?:you|amith)\b/i,
  /\bget\s+in\s+touch(?:\s+with\s+(?:you|amith))?\b/i,
  /\bcontact\s+(?:info(?:rmation)?|details)\b/i,
  /\b(?:your|amith(?:'s)?)\s+(?:phone|telephone)\s+number\b/i,
];

export function isContactQuestion(question: string): boolean {
  return contactPatterns.some((pattern) => pattern.test(question.trim()));
}
