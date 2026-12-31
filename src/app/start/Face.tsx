import type { Profile } from "@/lib/profile";

// mock/index.html の顔。1文字が1マスで、"." は塗らない
const HEAD = [
  "...hhhhhh...",
  ".hhhhhhhhhh.",
  ".hhsssssshh.",
  "hhsssssssshh",
  "hsssssssssh.",
  ".ssesssses..",
  ".ssssssssss.",
  ".ssssssssss.",
  "..sssmmsss..",
  "...ssssss...",
  ".bbbbssbbbb.",
  "bbbbbbbbbbbb",
];

type Cells = [row: number, column: number][];

/** 髪型に合わせて顔の外側を髪で埋め、笑った目と口を描く */
function grid(style: Profile["style"]) {
  const map = HEAD.map((row) => row.split(""));
  const fill = (rows: number[], columns: number[]) =>
    rows.forEach((y) => columns.forEach((x) => map[y]![x] === "." && (map[y]![x] = "h")));
  if (style === "bob") {
    fill([3, 4, 5, 6, 7, 8], [0, 10, 11]);
    fill([8], [1]);
    fill([9], [1, 2, 9, 10]);
  }
  if (style === "long") {
    fill([3, 4, 5, 6, 7, 8, 9, 10, 11], [0, 11]);
    fill([3, 4, 5, 6, 7, 8], [10]);
    fill([8], [1]);
    fill([9], [1, 2, 9, 10]);
  }
  if (style === "tail") {
    fill([1, 2, 3, 4, 5, 6, 7, 8], [11]);
    fill([3, 4, 5], [10]);
  }
  const put = (key: string, cells: Cells) => cells.forEach(([y, x]) => (map[y]![x] = key));
  put("s", [[5, 3], [5, 8], [8, 5], [8, 6]]);
  put("e", [[4, 3], [4, 8]]);
  put("m", [[8, 4], [8, 5], [8, 6], [8, 7], [9, 5], [9, 6]]);
  return map;
}

export function Face({ profile, label, className }: { profile: Profile; label: string; className?: string }) {
  const colors: Record<string, string> = { h: profile.hair, s: profile.skin, b: profile.cloth, e: "#23202b", m: "#b5565a" };
  return (
    <svg className={className} viewBox="0 0 12 12" shapeRendering="crispEdges" role="img" aria-label={label}>
      {grid(profile.style).map((row, y) =>
        row.map((key, x) => (key === "." ? null : <rect key={`${x}-${y}`} x={x} y={y} width="1" height="1" fill={colors[key]} />)),
      )}
    </svg>
  );
}
