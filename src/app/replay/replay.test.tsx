import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { Replay } from "./Replay";

const push = vi.fn();
vi.mock("next/navigation", () => ({ useRouter: () => ({ push }) }));

// jsdom は canvas を描けない
beforeEach(() => void vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(null));
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

const line = (text: string) => ({ who: "", text });

test("通知の前から夜明けまで読んで、マイページへ戻る", () => {
  render(<Replay no="第1夜" before={[line("見本の前の話")]} after={[line("見本の後の話")]} />);
  expect(screen.getByText("見本の前の話")).toBeTruthy();
  fireEvent.click(screen.getByRole("button", { name: "夜明けへ" }));
  expect(screen.getByText("見本の後の話")).toBeTruthy();
  fireEvent.click(screen.getByRole("button", { name: "マイページへ戻る" }));
  expect(push).toHaveBeenCalledWith("/mypage");
});
