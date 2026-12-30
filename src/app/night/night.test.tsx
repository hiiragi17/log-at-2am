import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, test } from "vitest";
import { clock } from "./dutyState";
import NightPage from "./page";

// 中身は作り物の見本の夜
afterEach(cleanup);

const open = (name: RegExp) => fireEvent.click(screen.getByRole("button", { name }));
const time = () => screen.getByLabelText("ゲーム内の時刻").textContent;

test("調べると時間が進み、調べ先が増える", () => {
  render(<NightPage />);
  expect(time()).toBe("02:00");
  expect(screen.queryByRole("button", { name: /見本の手がかり2/ })).toBeNull();

  open(/見本の手がかり1/);
  expect(time()).toBe("02:02");
  expect(screen.getByRole("status").textContent).toContain("見本の手がかり2");

  open(/見本の手がかり2/);
  expect(time()).toBe("02:04");
});

test("開き直しても時間は進まない", () => {
  render(<NightPage />);
  open(/見本のグラフ/);
  expect(screen.getByRole("img", { name: /推移のグラフ/ })).toBeTruthy();
  open(/見本のグラフ/);
  expect(screen.queryByRole("img")).toBeNull();
  open(/見本のグラフ/);
  expect(time()).toBe("02:02");
});

test("調べた内容はメモに残り、戻っても進み具合は変わらない", () => {
  render(<NightPage />);
  open(/見本の手がかり1/);
  open(/^メモ/);
  expect(screen.getByText("見本のメモ1")).toBeTruthy();
  open(/^調べる/);
  expect(time()).toBe("02:02");
  expect(screen.getByRole("button", { name: /見本の手がかり1.*確認済み/ })).toBeTruthy();
});

test("2つ目の場面の調べ先と正解は画面に出ない", () => {
  render(<NightPage />);
  expect(screen.queryByText("2つ目の場面の手がかり")).toBeNull();
});

test("時刻の表し方", () => {
  expect([clock(0), clock(59), clock(75)]).toEqual(["02:00", "02:59", "03:15"]);
});
