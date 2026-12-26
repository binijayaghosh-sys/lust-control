export type Screen = 'home' | 'urge' | 'journal' | 'progress' | 'profile' | 'checkin' | 'habits' | 'challenges' | 'coach' | 'recovery' | 'settings';
export type Go = (s: Screen) => void;
