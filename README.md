<div align="center">

<img src="docs/brand/logo.png" width="112" height="112" alt="Abi Punkt app icon" />

# Abi Punkt

**A beautiful Abitur grade calculator for all 16 German federal states.**
Enter your points, see your final grade, and find out exactly what it takes to reach your goal.

![Expo SDK 58](https://img.shields.io/badge/Expo-SDK%2058-000020?logo=expo&logoColor=white)
![React Native](https://img.shields.io/badge/React%20Native-0.88-61DAFB?logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178C6?logo=typescript&logoColor=white)
![Platform](https://img.shields.io/badge/platform-iOS%20%C2%B7%20Android-lightgrey)
![License](https://img.shields.io/badge/license-MIT-green)

<br />

<img src="docs/screenshots/01-overview.png" width="190" alt="Overview" />
<img src="docs/screenshots/02-semesters.png" width="190" alt="Semesters" />
<img src="docs/screenshots/03-exams.png" width="190" alt="Exams" />
<img src="docs/screenshots/05-coach.png" width="190" alt="Coach" />

</div>

---

## Why Abi Punkt?

Most grade calculators are spreadsheets with a UI bolted on. Abi Punkt is built the other way around: a calm, fast, pastel interface where every tap gives instant feedback, and the numbers always add up to the 900-point Abitur total.

- **All 16 Bundesländer** – each state sets the number of exams, their types, the multiplier and the rules of thumb.
- **Live projection** – your final grade updates with every point you enter, even before all exams are written.
- **Honest math** – nothing is dropped behind your back. If you have too many courses, the app tells you and you choose what to strike.

## Features

| | |
|---|---|
| **Overview** | Projected grade, Block I / Block II points, goal progress and the pass/fail rules at a glance. |
| **Semesters (Q1.1 – Q2.2)** | A grid of all subjects and terms. Tap a cell to set points; see which courses count. |
| **Subject detail** | Written and oral marks per term with adjustable weighting (50:50, 60:40, 40:60) and a manual override. |
| **Custom subjects** | Create your own subjects with an icon, colour, course type (LK / GK) and the terms they take place in. |
| **Exams (Block II)** | Pick your exam subjects, type (written / oral / presentation) and points. Add or remove exams beyond the state template. |
| **What if?** | Try out different points for courses *and* exams without touching your real data. |
| **Coach** | Choose a goal grade and see which exam or course average gets you there, plus a combined plan. |
| **Trend** | Average per term as a chart, strengths, weak spots and a per-subject comparison (points or grades). |
| **Optimize** | Subject ranking and a manual strike list for courses that do not have to count. |
| **Exam planner** | Plan exams in a week strip and get local push reminders (1 week, 3 days, 1 day, same day). |
| **PDF export** | One-page summary of grades, exams and pass rules to share or print. |
| **Settings** | Switch state template, set your target grade, change the number of exams, sort order, haptics and reduced motion. |

<div align="center">

<img src="docs/screenshots/06-trend.png" width="190" alt="Trend" />
<img src="docs/screenshots/07-exam-planner.png" width="190" alt="Exam planner" />
<img src="docs/screenshots/08-optimize.png" width="190" alt="Optimize" />
<img src="docs/screenshots/04-settings.png" width="190" alt="Settings" />

</div>

## How the calculation works

The Abitur total is **900 points**:

```
Block I   40 course slots x 15 points      = 600   (LK courses count twice)
Block II  exams x multiplier               = 300   (e.g. 5 exams x4, or 4 exams x5)
Grade     floor((1020 - points) / 18) / 10
```

- The number of exams, their types and the multiplier come from the state template and can be changed in Settings. Block II always stays at 300 points.
- Half-year marks are derived from written and oral marks with the chosen weighting, unless you set a mark manually.
- Courses you strike do not count. If you enter more than 40 course slots, Block I is scaled by the average and the app asks you to strike the rest yourself.
- Until exams are written, missing exams are projected with your current average.

> [!IMPORTANT]
> The state rules are an **approximation of the KMK model**, not an official calculation. Rules differ between states and schools, so always check your school's regulations before relying on a result.

## App Store assets

Ready-made 1290x2796 screenshots (7 slides, iPhone 6.9") live in [`docs/store`](docs/store). Re-render them with `docs/store/render.sh` after changing `slides.html` or the raw captures.

## Getting started

**Requirements:** Node.js 20+, and the [Expo Go](https://expo.dev/go) app on your phone (or an iOS simulator / Android emulator).

```bash
git clone https://github.com/EinsLucaaa/abi-punkt.git
cd abi-punkt
npm install
npx expo start
```

Scan the QR code with Expo Go, or press `i` for the iOS simulator and `a` for Android.

Everything runs in Expo Go, no custom native build required.

```bash
npx tsc --noEmit   # type check
```

## Tech stack

- [Expo](https://expo.dev) SDK 58 with [Expo Router](https://docs.expo.dev/router/introduction/) (file-based routing, native tabs on iOS)
- React Native 0.88, React 19, TypeScript (strict)
- `react-native-svg` for charts, `expo-haptics`, `expo-notifications`, `expo-print` and `expo-sharing`
- AsyncStorage for on-device persistence – **your data never leaves your phone**
- Urbanist via `@expo-google-fonts`
- Animations with React Native `Animated` (native driver), tuned for speed: ease-out curves, press feedback, staggered entrances

## Project structure

```
src/
  app/          Expo Router routes (tabs, stack screens, onboarding)
  screens/      Overview, Courses, Abitur, Coach, Verlauf, Optimize, Klausuren, Settings ...
  components/   UI kit (sheets, dialogs, segmented control, toggles) and motion helpers
  logic/        calc.ts (grade engine), klausur.ts (exam planner helpers)
  data/         16 state templates, subject icons
  store.tsx     Reducer-based global state with persistence
  export.ts     PDF generation
  notify.ts     Local reminder scheduling
```

## Privacy

Abi Punkt has no account, no backend and no analytics. Grades are stored locally on your device. The only data that leaves the app is what you explicitly share, such as the exported PDF.

## Roadmap

- [ ] Share results as an image card
- [ ] Dark mode
- [ ] Face ID / passcode lock
- [ ] Multiple profiles and scenarios
- [ ] Backup and restore (JSON / iCloud)
- [ ] Home screen widget
- [ ] More precise per-state rules

## Contributing

Issues and pull requests are welcome, especially corrections to a state's rules. Please run `npx tsc --noEmit` before opening a PR.

## License

[MIT](LICENSE)
