// マネーフォワードMEの「入出金明細」CSVを読む。
// 取り込みの部分はここだけにまとめてある。将来MFのAPIなどが使えるようになったら、
// 同じ形（ImportedTransaction）を返す別の取り込み方を足せばよい。
//
// CSVはShift_JISなので、文字コードの変換はブラウザ側（TextDecoder）で済ませてから渡す。

export type ImportedTransaction = {
  id: string; // MFの明細ID（同じ明細を2回取り込んでも重ならないようにする）
  date: string; // YYYY-MM-DD（支払った日）
  content: string;
  amount: number; // 支出はマイナス、収入はプラス
  institution: string;
  largeCategory: string;
  middleCategory: string;
  memo: string;
  isTarget: boolean; // 計算対象
  isTransfer: boolean; // 振替
};

// ダブルクォートで囲まれた値・中のカンマ・改行に対応したCSVの読み取り
export function parseCsv(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let field = "";
  let inQuotes = false;
  const s = text.replace(/^﻿/, "");
  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    if (inQuotes) {
      if (c === '"') {
        if (s[i + 1] === '"') {
          field += '"';
          i++;
        } else {
          inQuotes = false;
        }
      } else {
        field += c;
      }
    } else if (c === '"') {
      inQuotes = true;
    } else if (c === ",") {
      row.push(field);
      field = "";
    } else if (c === "\n" || c === "\r") {
      if (c === "\r" && s[i + 1] === "\n") i++;
      row.push(field);
      field = "";
      if (row.some((v) => v !== "")) rows.push(row);
      row = [];
    } else {
      field += c;
    }
  }
  row.push(field);
  if (row.some((v) => v !== "")) rows.push(row);
  return rows;
}

const HEADERS = {
  isTarget: "計算対象",
  date: "日付",
  content: "内容",
  amount: "金額（円）",
  institution: "保有金融機関",
  largeCategory: "大項目",
  middleCategory: "中項目",
  memo: "メモ",
  isTransfer: "振替",
  id: "ID",
} as const;

export class MfCsvError extends Error {}

export function parseMfCsv(text: string): ImportedTransaction[] {
  const [header, ...body] = parseCsv(text);
  if (!header) throw new MfCsvError("CSVが空です");

  const index = {} as Record<keyof typeof HEADERS, number>;
  for (const [key, name] of Object.entries(HEADERS)) {
    const i = header.findIndex((h) => h.trim() === name);
    if (i === -1) {
      throw new MfCsvError(`「${name}」の列が見つかりません。MFの入出金明細のCSVか確認してください`);
    }
    index[key as keyof typeof HEADERS] = i;
  }

  return body.map((cols, n) => {
    const get = (key: keyof typeof HEADERS) => (cols[index[key]] ?? "").trim();
    const date = get("date").replace(/\//g, "-");
    const amount = Number(get("amount").replace(/,/g, ""));
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !Number.isFinite(amount) || get("id") === "") {
      throw new MfCsvError(`${n + 2}行目が読めませんでした`);
    }
    return {
      id: get("id"),
      date,
      content: get("content"),
      amount,
      institution: get("institution"),
      largeCategory: get("largeCategory"),
      middleCategory: get("middleCategory"),
      memo: get("memo"),
      isTarget: get("isTarget") === "1",
      isTransfer: get("isTransfer") === "1",
    };
  });
}
