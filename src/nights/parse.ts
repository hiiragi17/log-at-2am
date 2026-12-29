import { nightPublicSchema, nightSecretSchema, type NightPublic, type NightSecret } from "./schema";

/** 形と、id の参照のつじつまを確かめる。おかしければ、全部の理由をまとめて投げる。 */
export function parseNight(publicData: unknown, secretData: unknown): { night: NightPublic; secret: NightSecret } {
  const night = nightPublicSchema.parse(publicData);
  const secret = nightSecretSchema.parse(secretData);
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

  const items = [...night.items, ...secret.stage2.items];
  const itemIds = items.map((i) => i.id);
  const firstIds = night.items.map((i) => i.id);
  const groupIds = night.groups.map((g) => g.id);
  for (const item of items) {
    known(groupIds, item.group, `${item.id} の group`);
    for (const by of item.by) known(itemIds, by, `${item.id} の by`);
    if (!item.start && item.by.length === 0) errors.push(`${item.id}: start も by もないので開けない`);
  }

  const causeIds = night.causes.map((c) => c.id);
  const fixIds = night.fixes.map((f) => f.id);
  for (const stage of [1, 2] as const) {
    // 1つ目の場面では、後から増える調べ先は使えない
    const usable = stage === 1 ? firstIds : itemIds;
    const answer = secret.answers[stage];
    known(causeIds, answer.cause, `answers.${stage}.cause`);
    known(fixIds, answer.fix, `answers.${stage}.fix`);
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
