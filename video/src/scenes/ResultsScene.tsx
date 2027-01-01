import { AbsoluteFill, useCurrentFrame, useVideoConfig, spring, interpolate } from "remotion";
import { COLORS, FONTS } from "../config";

const RESULTS = [
  { name: "Flat search", score: 57, color: COLORS.secondary },
  { name: "Memory Palace", score: 50, color: COLORS.primary },
];

export const ResultsScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const titleOpacity = interpolate(frame, [0, 20], [0, 1], { extrapolateRight: "clamp" });

  return (
    <AbsoluteFill
      style={{
        justifyContent: "flex-start",
        alignItems: "center",
        padding: 80,
        background: COLORS.backgroundGradient,
      }}
    >
      {/* Title */}
      <h2
        style={{
          fontSize: 56,
          fontWeight: 700,
          color: COLORS.text,
          opacity: titleOpacity,
          fontFamily: FONTS.heading,
          marginBottom: 10,
        }}
      >
        Measured So Far
      </h2>
      <p
        style={{
          fontSize: 28,
          color: COLORS.textMuted,
          opacity: titleOpacity,
          marginBottom: 50,
        }}
      >
        Right passage in the top 3, SQuAD, 30 questions
      </p>

      {/* Bar chart */}
      <div
        style={{
          width: "100%",
          maxWidth: 1200,
          display: "flex",
          flexDirection: "column",
          gap: 40,
          marginTop: 80,
        }}
      >
        {RESULTS.map((benchmark, i) => {
          const delay = 40 + i * 20;
          const barWidth = spring({
            frame: frame - delay,
            fps,
            config: { damping: 20, stiffness: 60 },
          });

          const isMemoryPalace = benchmark.name === "Memory Palace";
          const width = benchmark.score * barWidth;

          return (
            <div
              key={benchmark.name}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 20,
              }}
            >
              {/* Label */}
              <div
                style={{
                  width: 220,
                  fontSize: 24,
                  fontWeight: isMemoryPalace ? 700 : 500,
                  color: isMemoryPalace ? COLORS.primary : COLORS.text,
                  textAlign: "right",
                }}
              >
                {benchmark.name}
              </div>

              {/* Bar */}
              <div
                style={{
                  flex: 1,
                  height: 90,
                  backgroundColor: COLORS.card,
                  borderRadius: 8,
                  overflow: "hidden",
                  position: "relative",
                }}
              >
                <div
                  style={{
                    width: `${width}%`,
                    height: "100%",
                    backgroundColor: benchmark.color,
                    borderRadius: 8,
                    display: "flex",
                    alignItems: "center",
                    paddingLeft: 20,
                    transition: "width 0.3s ease-out",
                  }}
                >
                  {width > 20 && (
                    <span
                      style={{
                        fontSize: 32,
                        fontWeight: 700,
                        color: "#fff",
                        textShadow: "0 1px 2px rgba(0,0,0,0.3)",
                      }}
                    >
                      {benchmark.score}%
                    </span>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Key insight */}
      <div
        style={{
          position: "absolute",
          bottom: 80,
          padding: "20px 40px",
          backgroundColor: `${COLORS.primary}15`,
          border: `2px solid ${COLORS.primary}`,
          borderRadius: 16,
          opacity: interpolate(frame, [140, 160], [0, 1], { extrapolateRight: "clamp" }),
        }}
      >
        <span style={{ fontSize: 24, color: COLORS.text }}>
          Less to read than loading everything, but plain search still finds slightly more
        </span>
      </div>
    </AbsoluteFill>
  );
};
