import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, test, vi } from "vitest";
import samplePublic from "@/nights/sample/public.json";
import sampleSecret from "@/nights/sample/secret.json";
import { parseNight } from "@/nights/parse";
import { Duty } from "./Duty";
import { ItemBody } from "./ItemBody";
import { loadProgress, pausedAt, progressKey } from "./progress";
import { textsOf } from "./Terms";
import { Study } from "./Study";
import { Result } from "./Result";
import { start } from "./dutyState";
import { toStory } from "./talk";
import { sceneAt } from "../prologue/stage";
import type { Game } from "@/nights/schema";

const { night } = parseNight(samplePublic, sampleSecret);

vi.mock("./actions", () => ({ askHint: vi.fn(), submitAnswer: vi.fn() }));

afterEach(() => {
  cleanup();
  localStorage.clear();
});

const click = (name: RegExp) => fireEvent.click(screen.getByRole("button", { name }));
const play = (props: { version?: string; owner?: string } = {}) => {
  cleanup();
  render(<Duty no={1} night={night} version="v" {...props} />);
};
const begin = () => {
  click(/^(会話を飛ばす|現場へ向かう)$/);
  click(/^予習を飛ばす/);
};

test("開き直すと続きから。夜が変わった時と、別の人は最初から", () => {
  play();
  begin();
  click(/見本の手がかり1/);

  play();
  expect(screen.getByRole("button", { name: "メモ (1)" })).toBeTruthy();

  play({ owner: "other" });
  expect(screen.queryByRole("button", { name: /^メモ/ })).toBeNull();
  play({ version: "v2" });
  expect(screen.queryByRole("button", { name: /^メモ/ })).toBeNull();
});

test("確かめてから、最初からやり直せる", () => {
  const confirm = vi.spyOn(window, "confirm").mockReturnValue(false);
  play();
  begin();
  click(/見本の手がかり1/);
  click(/最初からやり直す/);
  expect(screen.getByRole("button", { name: "メモ (1)" })).toBeTruthy();
  confirm.mockReturnValue(true);
  click(/最初からやり直す/);
  expect(screen.getByRole("button", { name: "メモ (0)" })).toBeTruthy();
  confirm.mockRestore();
});

test("言葉は、画面に出ているものだけ並び、タップで説明が出る", () => {
  const terms = [
    { word: "見本の手がかり1", note: "見本の説明" },
    { word: "どこにも無い言葉", note: "出ない" },
    // 作り物の中の英単語の一部には当てない
    { word: "xample", note: "出ない" },
  ];
  render(<Duty no={1} night={{ ...night, terms }} version="v" />);
  begin();
  expect(screen.queryByRole("button", { name: "どこにも無い言葉" })).toBeNull();
  expect(screen.queryByRole("button", { name: "xample" })).toBeNull();
  fireEvent.click(screen.getByRole("button", { name: "見本の手がかり1", expanded: false }));
  expect(screen.getByText("見本の説明")).toBeTruthy();
});

test("予習の言葉は、解説が出てから並ぶ", () => {
  const terms = [{ word: "見本の解説", note: "見本の説明" }];
  const game: Game = {
    type: "lines",
    title: "見本の予習",
    say: "見本の前置き",
    learned: "見本の覚えたこと",
    rounds: [{ lines: ["見本の行A", "見本の行B"], answer: 1, why: "これは見本の解説", miss: "外れ" }],
  };
  render(<Study games={[game]} terms={terms} onDone={() => {}} />);
  expect(screen.queryByRole("button", { name: "見本の解説" })).toBeNull();
  click(/見本の行B/);
  expect(screen.getAllByRole("button", { name: "見本の解説" }).length).toBeGreaterThan(0);
});

test("長いログは端末の出力と同じ枠で出し、日本語の文章はそのまま", () => {
  const { container } = render(
    <ItemBody body={[{ type: "text", text: "[01:00:00] sample log line\nsecond line" }, { type: "text", text: "これは見本の文章です。\n二行目です。" }]} />,
  );
  expect(container.querySelectorAll("pre")).toHaveLength(1);
});

test("マイページ用の時刻は、途中の時だけ", () => {
  play();
  expect(pausedAt(progressKey("local", 1))).toBeNull();
  begin();
  click(/見本の手がかり1/);
  expect(pausedAt(progressKey("local", 1))).toBeGreaterThan(0);
});

test("別のタブが保存したら、そちらの途中経過に合わせる", () => {
  play();
  begin();
  const key = progressKey("local", 1);
  const saved = JSON.parse(localStorage.getItem(key)!);
  saved.progress.state.minutes = 30;
  localStorage.setItem(key, JSON.stringify(saved));
  act(() => {
    window.dispatchEvent(new StorageEvent("storage", { key }));
  });
  expect(screen.getByLabelText("ゲーム内の時刻").textContent).toBe("02:30");
});

test("形が壊れた途中経過は使わない", () => {
  const key = progressKey("local", 1);
  localStorage.setItem(key, JSON.stringify({ format: 1, version: "v", progress: { state: { seen: [], memos: [] } } }));
  expect(loadProgress(key, "v")).toBeNull();
});

test("言葉を探す文章には、項目の名前を入れない", () => {
  expect(textsOf([{ type: "text", title: "見本A", body: ["見本B", null, 1] }])).toEqual(["見本A", "見本B"]);
});

test("中身の壊れた途中経過は使わない", () => {
  play();
  begin();
  const key = progressKey("local", 1);
  const good = localStorage.getItem(key)!;
  expect(loadProgress(key, "v")).not.toBeNull();
  for (const broken of [{ clear: {} }, { second: {} }, { state: { memos: [null] } }]) {
    const saved = JSON.parse(good);
    Object.assign(saved.progress.state, broken.state);
    Object.assign(saved.progress, { ...broken, state: saved.progress.state });
    localStorage.setItem(key, JSON.stringify(saved));
    expect(loadProgress(key, "v")).toBeNull();
  }
});

test("振り返りだけにある言葉は、振り返りの中に置く", () => {
  const clear = { par: 10, talk: [], page: "見本の紙", story: "見本の話", takeaway: "見本の持ち帰り", line: "見本の一行", review: [{ name: "見本の手がかり", items: [], why: "見本の理由" }] };
  render(
    <Result clear={clear} state={start} unsaved={null} onAgain={() => {}} terms={[{ word: "見本の理由", note: "見本の説明" }]} />,
  );
  // 言葉の一覧 (details) が、振り返りの details の中にある
  const list = screen.getByRole("button", { name: "見本の理由", hidden: true }).closest("details")!;
  expect(list.parentElement?.closest("details")?.textContent).toContain("手がかりの振り返り");
});

test("2段階目の途中経過は、選択肢を省いた形でも使う", () => {
  play();
  begin();
  const key = progressKey("local", 1);
  const saved = JSON.parse(localStorage.getItem(key)!);
  const { banner, change, items } = parseNight(samplePublic, sampleSecret).secret.stage2;
  const load = (second: unknown) => {
    saved.progress.second = second;
    localStorage.setItem(key, JSON.stringify(saved));
    return loadProgress(key, "v");
  };
  expect(load({ banner, change, items })).not.toBeNull();
  expect(load({ banner, items })).toBeNull();
  expect(load({ banner, change, items: [{}] })).toBeNull();
});

test("夜の会話の地の文で、先輩を絵から出せる", () => {
  const story = toStory("見本", [
    { who: "先輩", text: "見本のせりふ" },
    { who: "", text: "見本の地の文", scene: "leave" },
  ]);
  expect(sceneAt(story, 0).people).toContain("senpai");
  expect(sceneAt(story, 1).people).not.toContain("senpai");
});
