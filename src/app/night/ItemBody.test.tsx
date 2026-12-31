import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, expect, test } from "vitest";
import { ItemBody } from "./ItemBody";

afterEach(cleanup);

test("中身を上から順に並べ、グラフには見出しと単位が付く", () => {
  render(
    <ItemBody
      body={[
        { type: "text", text: "見本の文" },
        { type: "chart", title: "見本の割合", unit: "%", values: [1, 2], max: 10, labels: [] },
      ]}
    />,
  );
  expect(screen.getByText("見本の文")).toBeTruthy();
  expect(screen.getByRole("img", { name: "見本の割合のグラフ: 1%, 2%" }).textContent).toContain("10%");
});

test("エラーの行に色を付けるのは、頼んだ時だけ", () => {
  const body = [{ type: "terminal" as const, command: "sample", output: "見本の行\nSampleError: 見本" }];
  const { container, rerender } = render(<ItemBody body={body} />);
  expect(container.querySelectorAll("pre span")).toHaveLength(1);
  rerender(<ItemBody body={body} markErrors />);
  expect([...container.querySelectorAll("pre span")].map((s) => s.textContent)).toEqual(["$ sample", "SampleError: 見本"]);
  expect(container.querySelector("pre")!.textContent).toBe("$ sample\n見本の行\nSampleError: 見本");
});
