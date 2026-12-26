# Lust Control

**Your mind. Your control.** A private self-improvement and habit-control app. Not medical treatment.

## Features
Streak dashboard, urge control (breathing, grounding, distractions), daily check-in, habits with calendar,
searchable trigger journal, daily challenges, 30-day plan, lessons, focus timer, calm sounds, XP and badges,
breathing patterns, support buddy, colour themes, backup restore, progress charts, risky times and milestones, a simulated offline coach
(no AI or API), PIN lock, private mode, daily reminder, data export and deletion, and recovery mode.

## Run on a computer
Needs Node.js 22 or newer.

```bash
npm install
npm run dev        # open the address it prints
npm run build      # type check and production build
```

## Android APK
Every push builds an APK: open **Actions**, pick the latest run and download **lust-control-apk**.

To build locally you also need JDK 21 and Android Studio:

```bash
npm run android
cd android && ./gradlew assembleDebug
```

## Structure
```
src/
  main.tsx, App.tsx, nav.ts, index.css
  lib/         types, store (localStorage), dates, coach, content, demo, native, pin
  components/  ui, Calendar
  screens/     Home, Urge, CheckIn, Habits, Journal, Challenges, Progress,
               Coach, Recovery, Profile, Settings, Onboarding, Lock
android/       Capacitor Android project
.github/workflows/build.yml
```

## Privacy and limits
- Data stays on the device in localStorage. There is no server or account.
- The PIN locks the screen; it does not encrypt stored data.
- Debug APKs from different builds are signed with different keys, so uninstall the old one before updating.
  Set up a permanent release key before sharing the app.
- No paid version yet.
