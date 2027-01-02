import { afterEach, beforeEach, expect, test, vi } from "vitest";

const oscillators = vi.fn();
const param = () => ({ value: 0, setValueAtTime: vi.fn(), exponentialRampToValueAtTime: vi.fn() });
const node = () => ({ connect: vi.fn(), start: vi.fn(), stop: vi.fn(), gain: param(), frequency: param(), type: "" });

class FakeAudio {
  state = "running";
  currentTime = 0;
  destination = {};
  createGain = node;
  createOscillator = () => {
    oscillators();
    return node();
  };
  resume = vi.fn(async () => {});
  suspend = vi.fn(async () => {});
}

beforeEach(() => {
  vi.resetModules();
  vi.useFakeTimers();
  vi.stubGlobal("AudioContext", FakeAudio);
  localStorage.clear();
  oscillators.mockClear();
});
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

test("操作するまでは鳴らさず、操作の後は曲と効果音が鳴る", async () => {
  const { sfx, wake } = await import("./sound");
  sfx("right");
  expect(oscillators).not.toHaveBeenCalled();
  wake();
  sfx("right");
  expect(oscillators).toHaveBeenCalledTimes(2);
  vi.advanceTimersByTime(60);
  expect(oscillators.mock.calls.length).toBeGreaterThan(2);
});

test("オフは保存され、鳴らさない", async () => {
  const first = await import("./sound");
  first.setSound({ on: false });
  vi.resetModules();
  const { getSound, sfx, wake } = await import("./sound");
  expect(getSound().on).toBe(false);
  wake();
  sfx("right");
  vi.advanceTimersByTime(60);
  expect(oscillators).not.toHaveBeenCalled();
});

test("壊れた保存値は、初期値にする", async () => {
  localStorage.setItem("sound", '{"music":9,"sfx":"x"}');
  const { defaultSound, getSound } = await import("./sound");
  expect(getSound()).toEqual(defaultSound);
});
