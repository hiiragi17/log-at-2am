import { CatFace } from "./CatFace";
import styles from "./title.module.css";

const RACKS = [12, 50, 88, 126];
const ROWS = [0, 1, 2, 3, 4, 5];
/* ランプは緑。1つだけ赤 */
const RED = { rack: 2, row: 1 };

/** 夜のサーバー室と、床の上の猫。 */
export function ServerRoom() {
  return (
    <svg className={styles.room} viewBox="0 0 160 96" shapeRendering="crispEdges" role="img" aria-label="夜のサーバー室と三毛猫">
      <rect y="80" width="160" height="16" fill="#1b2142" />
      <rect y="80" width="160" height="1" fill="#56678f" />
      {RACKS.map((x, rack) => (
        <g key={x}>
          <rect x={x} y="16" width="22" height="64" fill="#56678f" />
          <rect x={x + 1} y="17" width="20" height="62" fill="#17213c" />
          {ROWS.map((row) => {
            const red = rack === RED.rack && row === RED.row;
            return (
              <g key={row}>
                <rect x={x + 3} y={21 + row * 9} width="16" height="6" fill="#2b3a62" />
                <rect
                  className={red ? styles.red : undefined}
                  x={x + 15}
                  y={23 + row * 9}
                  width="2"
                  height="2"
                  fill={red ? "#ff5d5d" : "#6fd8b6"}
                />
              </g>
            );
          })}
        </g>
      ))}
      <CatFace x={66} y={64} size={2} />
    </svg>
  );
}
