/** A scripted, offline coach. It is NOT an AI model and sends nothing anywhere. */
const rules: [RegExp, string][] = [
  [/suicid|kill myself|end my life|self.?harm|hurt myself|want to die/i,
    'I am really glad you said this. I am only a scripted helper and cannot give the support you deserve. Please call Tele-MANAS on 14416 (India, free, 24x7) or 112 if you are in danger now, and tell someone you trust to stay with you.'],
  [/urge|tempt|craving|horny/i, 'An urge is a wave: it rises, peaks and falls. Stand up, leave the room you are in, and start the 2-minute breathing on the Urge tab. You do not have to act on it.'],
  [/slip|relaps|failed|gave in/i, 'A slip is information, not a verdict on you. Your progress still counts. Open Recovery from the Home screen, note what led up to it, and choose one small change.'],
  [/bored|boring/i, 'Boredom asks for something to do. Pick one: a 10-minute walk, 20 push-ups, or one page of a book.'],
  [/stress|anxi|tense|work|exam/i, 'That sounds heavy. Try breathing in for 4 and out for 6, five times. Then name the next small task, just one.'],
  [/lonely|alone|sad|depress/i, 'Feeling alone can make urges louder. Is there one person you could message right now, even just to say hello? If low mood lasts, a counsellor can really help.'],
  [/sleep|night|bed|late/i, 'Nights are a common weak spot. Charge your phone outside the bedroom and pick a fixed time to put it away.'],
  [/good|great|proud|better|win/i, 'That is worth noticing. What helped today? Write it in your journal so you can repeat it.'],
];

export function reply(text: string, streak: number, reason: string): string {
  const hit = rules.find(([pattern]) => pattern.test(text));
  if (hit) return hit[1];
  const memory = reason ? ` You wrote that you are doing this for: "${reason}".` : '';
  return `Thank you for sharing. You are on day ${streak}.${memory} What happened just before you started feeling this way?`;
}
