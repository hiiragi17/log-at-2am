// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { loadTraining } from "@/story/load";
import { publicTraining, trainingSchema } from "@/story/training";
import { answerTraining } from "./actions";
import { Training } from "./Training";

beforeEach(() => {
  vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "");
  localStorage.clear();
  HTMLCanvasElement.prototype.getContext = () => null;
});
afterEach(() => {
  cleanup();
  vi.unstubAllEnvs();
});

test("ブラウザに渡す形には、正解と外した時の言葉が無い", async () => {
  // 決めた項目のほかが混ざったら落ちるように、全体を比べる
  expect(publicTraining(await loadTraining())).toStrictEqual({
    title: "見本の研修",
    steps: [
      {
        say: "これは見本の説明です。",
        mood: "calm",
        show: [],
        question: {
          text: "見本の問いです。",
          choices: [
            { id: "a", label: "見本の選択肢A" },
            { id: "b", label: "見本の選択肢B" },
          ],
        },
      },
      {
        say: "見本の締めです。",
        mood: "smile",
        scene: "erase",
        show: [{ type: "terminal", command: "sample", output: "見本の出力" }],
        question: undefined,
      },
    ],
  });
});

test("正解はサーバーで判定する", async () => {
  const { version } = await loadTraining();
  expect(await answerTraining(version, 0, "a")).toEqual({ ok: false, miss: "見本の、外した時の言葉です。" });
  expect(await answerTraining(version, 0, "b")).toEqual({ ok: true });
  expect((await answerTraining(version, 9, "b")).ok).toBe(false);
  await expect(answerTraining(version, -1, "b")).rejects.toThrow();
});

test("画面を開いた後に研修が変わったら、判定せずに知らせる", async () => {
  expect(await answerTraining("old", 0, "b")).toEqual({ ok: false, miss: "内容が変わりました。開き直してください。" });
});

test("外すと先輩が声をかけ、当たると次へ進んで当直に入れる", async () => {
  const training = await loadTraining();
  render(<Training training={publicTraining(training)} version={training.version} />);
  fireEvent.click(screen.getByRole("button", { name: "見本の選択肢A" }));
  expect((await screen.findByRole("alert")).textContent).toContain("外した時の言葉");
  await vi.waitFor(() => expect(screen.getByRole<HTMLButtonElement>("button", { name: "見本の選択肢B" }).disabled).toBe(false));
  fireEvent.click(screen.getByRole("button", { name: "見本の選択肢B" }));
  expect(await screen.findByText("見本の締めです。")).toBeTruthy();
  expect(screen.queryByRole("alert")).toBeNull();
  expect(screen.getByRole("link", { name: "マイページへ" }).getAttribute("href")).toBe("/mypage");
});

test("問いの付け忘れや、選択肢に無い正解は読み込みで落とす", async () => {
  const { title, steps } = await loadTraining();
  const good = { title, steps };
  const [first, end] = steps;
  // 正しい形が通ることを先に確かめる。下の失敗が、ほかの理由で起きないように
  expect(trainingSchema.safeParse(good).success).toBe(true);
  expect(trainingSchema.safeParse({ ...good, steps: [end, end] }).success).toBe(false);
  const bad = { ...first, question: { ...first!.question!, answer: "z" } };
  expect(trainingSchema.safeParse({ ...good, steps: [bad, end] }).success).toBe(false);
});

test("研修の画面に出ている言葉は、説明を開ける", async () => {
  const training = publicTraining(await loadTraining());
  render(<Training training={{ ...training, terms: [{ word: training.steps[0]!.say, note: "見本の説明" }] }} version="v" />);
  fireEvent.click(screen.getByRole("button", { name: training.steps[0]!.say }));
  expect(screen.getByText("見本の説明")).toBeTruthy();
});

test("選択肢の内部の記号は、言葉の照合に入れない", async () => {
  const training = publicTraining(await loadTraining());
  const [first, ...rest] = training.steps;
  const question = { ...first!.question!, choices: [{ id: "hidden-id", label: "見本の選択肢" }] };
  const terms = [{ word: "hidden-id", note: "見本の説明" }];
  render(<Training training={{ ...training, steps: [{ ...first!, question }, ...rest], terms }} version="v" />);
  expect(screen.queryByRole("button", { name: "hidden-id" })).toBeNull();
});
