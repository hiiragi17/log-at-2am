import { nightPublicSchema, nightSecretSchema, type NightPublic, type NightSecret } from "./schema";

/** start から by をたどって開ける調べ先。by はどれか1つを調べれば開く。 */
function reachable(items: readonly { id: string; start: boolean; by: string[] }[]) {
  const open = new Set(items.filter((i) => i.start).map((i) => i.id));
  let size = -1;
  while (size !== open.size) {
    size = open.size;
    for (const item of items) if (item.by.some((by) => open.has(by))) open.add(item.id);
  }
  return open;
}

/** 形と、id の参照のつじつまを確かめる。おかしければ、全部の理由をまとめて投げる。 */
export function parseNight(publicData: unknown, secretData: unknown): { night: NightPublic; secret: NightSecret } {
  // 片方がおかしくても、両方を調べる
  const publicResult = nightPublicSchema.safeParse(publicData);
  const secretResult = nightSecretSchema.safeParse(secretData);
  if (!publicResult.success || !secretResult.success) {
    const lines = [
      ["公開", publicResult.error],
      ["非公開", secretResult.error],
    ] as const;
    throw new Error(
      `夜のデータの形がおかしい\n${lines
        .flatMap(([side, error]) => (error?.issues ?? []).map((i) => `${side} ${i.path.join(".")}: ${i.message}`))
        .join("\n")}`,
    );
  }
  const night = publicResult.data;
  const secret = secretResult.data;
  const errors: string[] = [];

  const known = (ids: Iterable<string>, id: string, where: string) => {
    if (!new Set(ids).has(id)) errors.push(`${where}: ${id} がない`);
  };
  const unique = (list: { id: string }[], where: string) => {
    const seen = new Set<string>();
    for (const { id } of list) {
      if (seen.has(id)) errors.push(`${where}: ${id} が重なっている`);
      seen.add(id);
    }
  };

  if (night.id !== secret.id) errors.push(`id が違う: ${night.id} と ${secret.id}`);
  unique(night.groups, "groups");
  unique(night.items, "items");
  unique(secret.stage2.items, "stage2.items");
  unique(night.causes, "causes");
  unique(night.fixes, "fixes");
  unique(secret.stage2.causes ?? [], "stage2.causes");
  unique(secret.stage2.fixes ?? [], "stage2.fixes");

  const items = [...night.items, ...secret.stage2.items];
  const itemIds = items.map((i) => i.id);
  const firstIds = night.items.map((i) => i.id);
  const groupIds = night.groups.map((g) => g.id);
  for (const item of items) {
    known(groupIds, item.group, `${item.id} の group`);
    for (const by of item.by) known(itemIds, by, `${item.id} の by`);
    if (!item.start && item.by.length === 0) errors.push(`${item.id}: start も by もないので開けない`);
  }

  // 2つ目の場面は、同じ id の調べ先を差し替えて、新しい id を足したもの
  const second = new Map(night.items.map((i) => [i.id, i]));
  for (const item of secret.stage2.items) second.set(item.id, item);
  for (const [stage, list] of [
    [1, night.items],
    [2, [...second.values()]],
  ] as const) {
    const open = reachable(list);
    for (const item of list) {
      if (!open.has(item.id)) errors.push(`${item.id}: ${stage}つ目の場面で開けない`);
    }
  }

  const ids = (list: { id: string }[]) => list.map((c) => c.id);
  const choices = {
    1: { cause: ids(night.causes), fix: ids(night.fixes) },
    2: { cause: ids(secret.stage2.causes ?? night.causes), fix: ids(secret.stage2.fixes ?? night.fixes) },
  };
  const causeIds = [...choices[1].cause, ...choices[2].cause];
  const fixIds = [...choices[1].fix, ...choices[2].fix];
  for (const stage of [1, 2] as const) {
    // 1つ目の場面では、後から増える調べ先は使えない
    const usable = stage === 1 ? firstIds : itemIds;
    const answer = secret.answers[stage];
    known(choices[stage].cause, answer.cause, `answers.${stage}.cause`);
    known(choices[stage].fix, answer.fix, `answers.${stage}.fix`);
    for (const id of answer.evidence) known(usable, id, `answers.${stage}.evidence`);
    for (const hint of secret.hints[stage]) {
      if (hint.item !== null) known(usable, hint.item, `hints.${stage}`);
    }
  }
  for (const [name, ids, record] of [
    ["why.cause", causeIds, secret.why.cause],
    ["why.fix", fixIds, secret.why.fix],
    ["why.evidence", itemIds, secret.why.evidence],
  ] as const) {
    for (const id of Object.keys(record)) if (id !== "other") known(ids, id, name);
  }
  for (const { items: reviewed } of secret.clear.review) {
    for (const id of reviewed) known(itemIds, id, "clear.review");
  }

  if (errors.length > 0) throw new Error(`夜 ${night.id} のデータがおかしい\n${errors.join("\n")}`);
  return { night, secret };
}
