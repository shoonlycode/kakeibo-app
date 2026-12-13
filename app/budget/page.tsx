import { getBudgets } from "@/lib/db";
import { EXPENSE_ROWS } from "@/lib/categories";
import BudgetForm from "./BudgetForm";

export const dynamic = "force-dynamic";

export default async function BudgetPage() {
  const budgets = await getBudgets();
  const initial = EXPENSE_ROWS.map((row) => ({ row, amount: budgets.get(row) ?? null }));
  return (
    <div className="space-y-4">
      <h1 className="text-lg font-bold">毎月の予算</h1>
      <p className="text-sm text-neutral-600">項目ごとに1か月の予算を入れてください。空欄の項目は予算なしになります。</p>
      <BudgetForm initial={initial} />
    </div>
  );
}
