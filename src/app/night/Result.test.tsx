import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, test, vi } from "vitest";
import { start } from "./dutyState";
import { Result } from "./Result";

afterEach(cleanup);

const clear = { par: 10, story: "見本の話", takeaway: "見本の持ち帰り", review: [], talk: [], line: "見本の一行" };

test("記録できなければ知らせて、送り直せる", () => {
  const retry = vi.fn();
  render(<Result clear={clear} state={start} unsaved={{ stale: false, failed: false, sending: false, retry }} onAgain={() => {}} />);
  expect(screen.getByRole("alert").textContent).toContain("記録できませんでした");
  fireEvent.click(screen.getByRole("button", { name: "もう一度記録する" }));
  expect(retry).toHaveBeenCalled();
});

test("記録できていれば、何も出さない", () => {
  render(<Result clear={clear} state={start} unsaved={null} onAgain={() => {}} />);
  expect(screen.queryByRole("alert")).toBeNull();
});

test("次の夜があれば進めて、記録できていない間は出さない", () => {
  const retry = vi.fn();
  const { rerender } = render(<Result clear={clear} state={start} unsaved={null} next={2} onAgain={() => {}} />);
  expect(screen.getByRole("link", { name: "次の夜へ" }).getAttribute("href")).toBe("/night?n=2");
  rerender(<Result clear={clear} state={start} unsaved={{ stale: false, failed: false, sending: false, retry }} next={2} onAgain={() => {}} />);
  expect(screen.queryByRole("link", { name: "次の夜へ" })).toBeNull();
  rerender(<Result clear={clear} state={start} unsaved={null} onAgain={() => {}} />);
  expect(screen.queryByRole("link", { name: "次の夜へ" })).toBeNull();
});
