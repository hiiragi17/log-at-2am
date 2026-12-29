/* mock/index.html の CATFACE (通常の表情) を、色まで塗り分けた状態にしたもの */
const MAP = [
  "..o........z..",
  ".ooo......zzz.",
  ".opoo....zzpz.",
  ".oppookkkzppz.",
  ".oooookkkzzzz.",
  "oooheokkkhezzz",
  "oooeeokkkeekkk",
  "kkkeekkkkeekkk",
  "kbbkwwppwwkbbk",
  "kkkwwmwwmwwkkk",
  ".kkwwwmmwwwkk.",
  "...kkkkkkkk...",
];
const COLORS: Record<string, string> = {
  k: "#fff6e8",
  o: "#f2ae5f",
  z: "#4b4650",
  w: "#fff6e8",
  e: "#2a2230",
  h: "#ffffff",
  p: "#ff8f9c",
  b: "#ffab9e",
  m: "#8a4a3a",
};

/** 親の <svg> の中に、左上を (x, y) にして描く。size は 1 マスの大きさ。 */
export function CatFace({ x, y, size = 1 }: { x: number; y: number; size?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${size})`}>
      {MAP.flatMap((row, dy) =>
        [...row].map((key, dx) =>
          key === "." ? null : <rect key={`${dx},${dy}`} x={dx} y={dy} width="1" height="1" fill={COLORS[key]} />,
        ),
      )}
    </g>
  );
}
