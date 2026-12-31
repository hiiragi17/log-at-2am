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
