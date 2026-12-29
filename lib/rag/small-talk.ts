const greetingPattern =
  /^(?:hi|hello|hey|good morning|good afternoon|good evening)(?: there)?$/i;
const howAreYouPattern =
  /^(?:how are you|how are things|how's it going|what's up)$/i;
const helpPattern =
  /^(?:how can i help(?: you)?|how can you help(?: me)?|what can i ask(?: you)?(?: about)?|what can you do|what can you help me with)$/i;
const thanksPattern = /^(?:thanks|thank you|thx|i appreciate it)$/i;

const invitation =
  'You can ask me about my experience, projects, publications, writing, or interests.';

export function getSmallTalkResponse(question: string): string | undefined {
  const normalized = question
    .trim()
    .toLowerCase()
    .replace(/[.!?]+$/, '')
    .replace(/\s+/g, ' ');

  if (greetingPattern.test(normalized)) return `Hi! ${invitation}`;
  if (howAreYouPattern.test(normalized)) {
    return `I'm doing well, thanks for asking! ${invitation}`;
  }
  if (helpPattern.test(normalized)) {
    return `I can answer questions about my experience, projects, publications, writing, and interests.`;
  }
  if (thanksPattern.test(normalized)) return `You're welcome! ${invitation}`;

  return undefined;
}
