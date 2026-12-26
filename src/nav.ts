export type Screen = 'home' | 'urge' | 'journal' | 'progress' | 'profile' | 'checkin' | 'habits' | 'challenges' | 'coach' | 'recovery' | 'settings' | 'program' | 'learn' | 'focus' | 'sounds' | 'rewards';
export type Go = (s: Screen) => void;
