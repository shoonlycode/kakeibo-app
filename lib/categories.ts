// 家計管理表（スプレッドシート）の行を、アプリの正式な項目にする。
// MFの中項目（★自炊など）は、ここで表の行に変換する。

export const EXPENSE_ROWS = [
  "家賃",
  "通信費",
  "サブスク費",
  "交通費(定期代)",
  "自炊",
  "外食",
  "日用品",
  "交通費",
  "交際費",
  "水道光熱費",
  "税金",
  "美容・服",
  "旅行・遠出",
  "音楽推し活",
  "ほしいもの費",
  "プレゼント代",
  "自己投資",
] as const;

export const INCOME_ROWS = ["手取り", "その他（収入）"] as const;

export const UNCLASSIFIED = "未分類";

export type Row = (typeof EXPENSE_ROWS)[number] | (typeof INCOME_ROWS)[number] | typeof UNCLASSIFIED;

// ★☆⭐ などの印を取る（MFのCSVはShift_JISなので⭐が消えることもある）
export function normalizeCategory(name: string): string {
  return name.replace(/^[^\p{L}\p{N}]+/u, "").trim();
}

type Input = {
  largeCategory: string;
  middleCategory: string;
  content: string;
  amount: number;
};

// 1件の明細が、表のどの行に入るかを決める
export function toRow({ largeCategory, middleCategory, content, amount }: Input): Row {
  const middle = normalizeCategory(middleCategory);
  const large = normalizeCategory(largeCategory);

  if (large === "収入" || (amount > 0 && middle === "給与")) {
    return middle === "給与" ? "手取り" : "その他（収入）";
  }

  switch (middle) {
    case "自炊":
      return "自炊";
    case "外食":
      return "外食";
    case "日用品":
      return "日用品";
    case "交際費":
      return "交際費";
    case "通信費":
      return "通信費";
    case "水道光熱":
    case "水道光熱費":
      return "水道光熱費";
    case "美容・服":
    case "医療":
      return "美容・服";
    case "旅行遠出":
    case "旅行・遠出":
      return "旅行・遠出";
    case "音楽推し活":
      return "音楽推し活";
    case "欲しいもの費":
    case "ほしいもの費":
      return "ほしいもの費";
    case "プレゼント":
    case "プレゼント代":
      return "プレゼント代";
    case "自己投資":
      return "自己投資";
    // これから作る予定の中項目（表の行と1対1）
    case "家賃":
      return "家賃";
    case "サブスク":
    case "サブスク費":
      return "サブスク費";
    case "定期代":
      return "交通費(定期代)";
    case "税金":
      return "税金";
    // 今の★交通費は、定期券だけ「交通費(定期代)」に分ける
    case "交通費":
      return /定期/.test(content) ? "交通費(定期代)" : "交通費";
    // 今の★住は、家賃・税金・サブスク費に分ける
    case "住":
      if (/家賃|MHF/i.test(content)) return "家賃";
      if (/税/.test(content)) return "税金";
      return "サブスク費";
  }
  // 項目がついていないプラスの明細（ポイント・返金など）は、表では「その他（収入）」に入れている
  if (amount > 0) return "その他（収入）";
  return UNCLASSIFIED;
}

export function isIncomeRow(row: Row): boolean {
  return (INCOME_ROWS as readonly string[]).includes(row);
}
