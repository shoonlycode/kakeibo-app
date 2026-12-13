import { saveBudgets } from "@/lib/db";

export async function PUT(request: Request) {
  const body = (await request.json()) as { budgets?: unknown };
  if (!Array.isArray(body.budgets)) {
    return Response.json({ error: "予算の形が正しくありません" }, { status: 400 });
  }
  const budgets: { row: string; amount: number | null }[] = [];
  for (const b of body.budgets as { row?: unknown; amount?: unknown }[]) {
    if (typeof b.row !== "string") continue;
    if (b.amount === null) budgets.push({ row: b.row, amount: null });
    else if (typeof b.amount === "number" && Number.isFinite(b.amount) && b.amount >= 0)
      budgets.push({ row: b.row, amount: b.amount });
    else return Response.json({ error: `${b.row}の金額が正しくありません` }, { status: 400 });
  }
  await saveBudgets(budgets);
  return Response.json({ ok: true });
}
