import { test } from "node:test";
import assert from "node:assert/strict";
import { toRow } from "./categories.ts";
import { parseMfCsv } from "./importers/mf-csv.ts";

const base = { largeCategory: "食費", content: "", amount: -1000 };

test("★中項目を表の行に変換する", () => {
  assert.equal(toRow({ ...base, middleCategory: "★外食" }), "外食");
  assert.equal(toRow({ ...base, middleCategory: "⭐医療" }), "美容・服");
  assert.equal(toRow({ ...base, middleCategory: "医療" }), "美容・服"); // Shift_JISで⭐が消えた場合
  assert.equal(toRow({ ...base, middleCategory: "☆自己投資" }), "自己投資");
  assert.equal(toRow({ ...base, middleCategory: "★欲しいもの費" }), "ほしいもの費");
  assert.equal(toRow({ ...base, middleCategory: "★住", content: "MHF家賃収納" }), "家賃");
  assert.equal(toRow({ ...base, middleCategory: "★住", content: "Google One" }), "サブスク費");
  assert.equal(toRow({ ...base, middleCategory: "★交通費", content: "東京メトロ 定期券" }), "交通費(定期代)");
  assert.equal(toRow({ ...base, middleCategory: "★交通費", content: "PASMOチャージ" }), "交通費");
  assert.equal(toRow({ ...base, middleCategory: "未分類" }), "未分類");
  assert.equal(
    toRow({ largeCategory: "未分類", middleCategory: "未分類", content: "GOOGLE ONE", amount: 440 }),
    "その他（収入）",
  );
  assert.equal(
    toRow({ largeCategory: "収入", middleCategory: "給与", content: "給与", amount: 250000 }),
    "手取り",
  );
  assert.equal(
    toRow({ largeCategory: "収入", middleCategory: "★メルカリ", content: "", amount: 3000 }),
    "その他（収入）",
  );
});

test("MFのCSVを読む", () => {
  const csv = [
    '"計算対象","日付","内容","金額（円）","保有金融機関","大項目","中項目","メモ","振替","ID"',
    '"1","2026/12/12","BUoY Cafe","-1300","PayPay","食費","★外食","","0","abc"',
    '"0","2026/12/06","BAGUS, 渋谷","-31000","楽天カード","食費","★外食","割り勘","0","def"',
  ].join("\r\n");
  const rows = parseMfCsv(csv);
  assert.equal(rows.length, 2);
  assert.deepEqual(rows[0], {
    id: "abc",
    date: "2026-12-12",
    content: "BUoY Cafe",
    amount: -1300,
    institution: "PayPay",
    largeCategory: "食費",
    middleCategory: "★外食",
    memo: "",
    isTarget: true,
    isTransfer: false,
  });
  assert.equal(rows[1].content, "BAGUS, 渋谷");
  assert.equal(rows[1].isTarget, false);
});

test("違うCSVはエラー", () => {
  assert.throws(() => parseMfCsv("取引日,出金金額（円）\n2026/12/12,100"), /列が見つかりません/);
});
