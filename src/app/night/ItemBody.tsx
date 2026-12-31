import type { Item } from "./dutyState";
import styles from "./night.module.css";

type Block = Item["body"][number];
type Chart = Extract<Block, { type: "chart" }>;

const W = 320;
const H = 110;
const [L, R, T, B] = [34, 8, 8, 20];

function LineChart({ values, max, labels, title, unit = "" }: Chart) {
  const x = (i: number) => L + ((W - L - R) * i) / (values.length - 1);
  const y = (v: number) => T + (H - T - B) * (1 - v / max);
  const last = values.length - 1;

  return (
    <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`${title ?? "推移"}のグラフ: ${values.map((v) => `${v}${unit}`).join(", ")}`}>
      {[0, max / 2, max].map((v) => (
        <g key={v}>
          <line x1={L} x2={W - R} y1={y(v)} y2={y(v)} stroke="#304066" />
          <text x={L - 4} y={y(v) + 3} textAnchor="end">
            {v}
            {unit}
          </text>
        </g>
      ))}
      <polyline points={values.map((v, i) => `${x(i)},${y(v)}`).join(" ")} fill="none" stroke="#6fd8b6" strokeWidth="2" />
      {labels.map(([i, text]) => (
        <text key={i} x={x(i)} y={H - 5} textAnchor={i === 0 ? "start" : i === last ? "end" : "middle"}>
          {text}
        </text>
      ))}
    </svg>
  );
}

export function ItemBody({ body }: { body: Item["body"] }) {
  return (
    <div className={styles.blocks}>
      {body.map((block, i) => (
        <BodyBlock key={i} body={block} />
      ))}
    </div>
  );
}

function BodyBlock({ body }: { body: Block }) {
  switch (body.type) {
    case "text":
      return <p className={styles.text}>{body.text}</p>;
    case "chat":
      return (
        <div>
          <b>{body.from}</b> <time>{body.time}</time>
          <p className={styles.text}>{body.text}</p>
        </div>
      );
    case "terminal":
      return (
        <pre>
          <span className={styles.command}>$ {body.command}</span>
          {`\n${body.output}`}
        </pre>
      );
    case "chart":
      return (
        <figure>
          {body.title && <figcaption>{body.title}</figcaption>}
          <LineChart {...body} />
        </figure>
      );
  }
}
