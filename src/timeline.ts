export type Speaker = 'Narrator' | 'Juliane' | 'Mother' | 'Pilot' | 'Rescue worker';

export interface Cue {
  scene: number;
  who: Speaker;
  text: string;
  start: number;
  dur: number;
}

const RAW: Array<[number, Speaker, string]> = [
  [1, 'Narrator', 'On Christmas Eve, 1971, a 17-year-old girl named Juliane was travelling with her mother over the Amazon rainforest.'],
  [1, 'Mother', "Juliane, look outside! Isn't the view beautiful?"],
  [1, 'Juliane', "It's amazing, Mom! I've never seen anything like this."],
  [1, 'Pilot', "Ladies and gentlemen, we're experiencing some bad weather. Please remain seated."],
  [1, 'Narrator', 'Suddenly, a violent storm hit the aircraft.'],
  [1, 'Mother', 'Juliane! Hold on!'],
  [2, 'Narrator', 'When Juliane regained consciousness, she was alone in the middle of the Amazon rainforest.'],
  [2, 'Juliane', 'Mom? MOM?! Where are you?'],
  [2, 'Juliane', 'Is anybody there? Please!'],
  [2, 'Narrator', 'She had no way to contact anyone. But she remembered something important her father had taught her.'],
  [2, 'Juliane', 'Water flows towards civilization. I need to find a stream.'],
  [3, 'Narrator', 'Juliane began following a stream through the dense rainforest.'],
  [3, 'Juliane', "I can't give up. I have to keep going."],
  [3, 'Narrator', 'Days passed. She continued searching until she finally spotted something unexpected.'],
  [3, 'Juliane', 'Wait... is that a shelter?'],
  [4, 'Narrator', 'After 11 days, Juliane discovered a shelter near a river.'],
  [4, 'Rescue worker', 'Hey! Who are you? What happened to you?'],
  [4, 'Juliane', 'My name is Juliane. I survived a plane crash. Please help me.'],
  [4, 'Rescue worker', "Don't worry. You're safe now. We're going to get you help."],
  [5, 'Narrator', 'Juliane had survived one of the most extraordinary aviation disasters in history. She was the only survivor of the crash.'],
  [5, 'Narrator', 'Sometimes, the will to survive is stronger than the impossible.'],
];

// ~13 frames per word (about 138 wpm, dramatic pace), minimum 2.5 s per line,
// 22-frame gap between lines, 24-frame lead-in, 140-frame tail for THE END.
let cursor = 24;
export const CUES: Cue[] = RAW.map(([scene, who, text]) => {
  const words = text.trim().split(/\s+/).length;
  const dur = Math.max(75, Math.round(words * 13));
  const cue: Cue = {scene, who, text, start: cursor, dur};
  cursor += dur + 22;
  return cue;
});

export const TOTAL_FRAMES = cursor + 140; // ~3532 frames = 117.7 s

export interface SceneMeta {
  n: number;
  title: string;
  start: number;
  end: number;
}

const sceneStart = (n: number): number => {
  const first = CUES.find((c) => c.scene === n)!;
  return n === 1 ? 0 : first.start - 15;
};

const TITLES = ['THE FLIGHT', 'ALONE IN THE RAINFOREST', 'THE JOURNEY', 'THE RESCUE', 'SURVIVAL'];

export const SCENES: SceneMeta[] = [1, 2, 3, 4, 5].map((n, i) => ({
  n,
  title: TITLES[i],
  start: sceneStart(n),
  end: n < 5 ? sceneStart(n + 1) : TOTAL_FRAMES,
}));

// Scene 1: the storm starts on the cue "Suddenly, a violent storm hit the aircraft."
export const S1_STORM = CUES[4].start - SCENES[0].start;
