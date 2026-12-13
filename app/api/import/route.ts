import { saveTransactions } from "@/lib/db";
import type { ImportedTransaction } from "@/lib/importers/mf-csv";

function isTransaction(t: unknown): t is ImportedTransaction {
  if (typeof t !== "object" || t === null) return false;
  const x = t as Record<string, unknown>;
  return (
    typeof x.id === "string" &&
    x.id !== "" &&
    typeof x.date === "string" &&
    /^\d{4}-\d{2}-\d{2}$/.test(x.date) &&
    typeof x.amount === "number" &&
    Number.isFinite(x.amount) &&
    ["content", "institution", "largeCategory", "middleCategory", "memo"].every((k) => typeof x[k] === "string") &&
    typeof x.isTarget === "boolean" &&
    typeof x.isTransfer === "boolean"
  );
}

export async function POST(request: Request) {
  const body = (await request.json()) as { fileName?: unknown; transactions?: unknown };
  if (!Array.isArray(body.transactions) || !body.transactions.every(isTransaction)) {
    return Response.json({ error: "明細の形が正しくありません" }, { status: 400 });
  }
  if (body.transactions.length > 5000) {
    return Response.json({ error: "一度に取り込めるのは5000件までです" }, { status: 400 });
  }
  const fileName = typeof body.fileName === "string" ? body.fileName.slice(0, 200) : "";
  const count = await saveTransactions(body.transactions, "mf-csv", fileName);
  return Response.json({ count });
}
