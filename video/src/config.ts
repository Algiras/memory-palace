// Memory Palace Explainer Video Configuration

export const FPS = 30;

// Scene definitions with timing - matched to Kokoro voiceover durations
export const SCENES = [
  {
    id: "intro",
    title: "Memory Palace",
    subtitle: "Ancient Wisdom Meets Modern AI",
    durationInFrames: 230,
    audioFile: "01-intro.wav",
  },
  {
    id: "problem",
    title: "The Problem",
    subtitle: "LLMs Forget & Hallucinate",
    durationInFrames: 300,
    audioFile: "02-problem.wav",
  },
  {
    id: "smashin",
    title: "SMASHIN SCOPE",
    subtitle: "12-Factor Memorable Encoding",
    durationInFrames: 440,
    audioFile: "03-smashin.wav",
  },
  {
    id: "hierarchy",
    title: "Hierarchical Index",
    subtitle: "Two Steps to a Memory",
    durationInFrames: 345,
    audioFile: "04-hierarchy.wav",
  },
  {
    id: "verification",
    title: "Verification Tokens",
    subtitle: "Was the Memory Used?",
    durationInFrames: 300,
    audioFile: "05-verification.wav",
  },
  {
    id: "redqueen",
    title: "Red Queen Protocol",
    subtitle: "Adversarial Pre-Learning",
    durationInFrames: 350,
    audioFile: "06-redqueen.wav",
  },
  {
    id: "results",
    title: "Measured So Far",
    subtitle: "What the Tests Show",
    durationInFrames: 320,
    audioFile: "07-results.wav",
  },
  {
    id: "outro",
    title: "Get Started",
    subtitle: "npx memory-palace-red-queen",
    durationInFrames: 270,
    audioFile: "08-outro.wav",
  },
];

// Calculate scene start frames
export const getSceneStart = (index: number): number => {
  return SCENES.slice(0, index).reduce((acc, scene) => acc + scene.durationInFrames, 0);
};

export const TOTAL_FRAMES = SCENES.reduce((acc, scene) => acc + scene.durationInFrames, 0);

// Colors - Dark theme with accent colors
export const COLORS = {
  background: "#0a0a0f",
  backgroundGradient: "linear-gradient(135deg, #0a0a0f 0%, #1a1a2e 100%)",
  primary: "#00d4aa",      // Teal/green - Memory Palace brand
  secondary: "#6366f1",    // Indigo
  accent: "#f59e0b",       // Amber for highlights
  danger: "#ef4444",       // Red for problems/errors
  success: "#22c55e",      // Green for success
  text: "#ffffff",
  textMuted: "#94a3b8",
  card: "rgba(255, 255, 255, 0.05)",
  cardBorder: "rgba(255, 255, 255, 0.1)",
};

// Typography
export const FONTS = {
  heading: "'Inter', -apple-system, BlinkMacSystemFont, sans-serif",
  body: "'Inter', -apple-system, BlinkMacSystemFont, sans-serif",
  mono: "'JetBrains Mono', 'Fira Code', monospace",
};
