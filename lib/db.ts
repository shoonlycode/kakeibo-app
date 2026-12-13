import { getCloudflareContext } from "@opennextjs/cloudflare";
import { EXPENSE_ROWS, INCOME_ROWS, UNCLASSIFIED, isIncomeRow, toRow, type Row } from "./categories";
import type { ImportedTransaction } from "./importers/mf-csv";

export function getDB(): D1Database {
  return getCloudflareContext().env.DB;
}

export async function saveTransactions(
  transactions: ImportedTransaction[],
  source: string,
  fileName: string,
): Promise<number> {
  const db = getDB();
  const statements = transactions.map((t) =>
    db
      .prepare(
        `INSERT INTO transactions
           (id, date, content, amount, institution, large_category, middle_category, memo, is_target, is_transfer, row, source)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
         ON CONFLICT(id) DO UPDATE SET
           date = excluded.date, content = excluded.content, amount = excluded.amount,
           institution = excluded.institution, large_category = excluded.large_category,
           middle_category = excluded.middle_category, memo = excluded.memo,
           is_target = excluded.is_target, is_transfer = excluded.is_transfer,
           row = excluded.row, imported_at = datetime('now')`,
      )
      .bind(
        t.id,
        t.date,
        t.content,
        Math.round(t.amount),
        t.institution,
        t.largeCategory,
        t.middleCategory,
        t.memo,
        t.isTarget ? 1 : 0,
        t.isTransfer ? 1 : 0,
        toRow(t),
        source,
      ),
  );
  for (let i = 0; i < statements.length; i += 50) {
    await db.batch(statements.slice(i, i + 50));
  }
  const dates = transactions.map((t) => t.date).sort();
  await db
    .prepare("INSERT INTO imports (source, file_name, row_count, date_from, date_to) VALUES (?, ?, ?, ?, ?)")
    .bind(source, fileName, transactions.length, dates[0] ?? null, dates.at(-1) ?? null)
    .run();
  return transactions.length;
}

export type MonthSummary = {
  month: string; // YYYY-MM
  rows: { row: Row; spent: number; budget: number | null; count: number }[];
  income: { row: Row; amount: number }[];
  spentTotal: number;
  budgetTotal: number;
  incomeTotal: number;
};

// 支払った月で数える。計算対象で、振替ではない明細だけを使う。
export async function getMonthSummary(month: string): Promise<MonthSummary> {
  const db = getDB();
  const [sums, budgets] = await Promise.all([
    db
      .prepare(
        `SELECT row, SUM(amount) AS total, COUNT(*) AS count FROM transactions
         WHERE date LIKE ? AND is_target = 1 AND is_transfer = 0
         GROUP BY row`,
      )
      .bind(`${month}-%`)
      .all<{ row: Row; total: number; count: number }>(),
    db.prepare("SELECT row, amount FROM budgets").all<{ row: Row; amount: number }>(),
  ]);

  const byRow = new Map(sums.results.map((r) => [r.row, r]));
  const budgetByRow = new Map(budgets.results.map((b) => [b.row, b.amount]));

  const rowNames: Row[] = [...EXPENSE_ROWS];
  if (byRow.has(UNCLASSIFIED)) rowNames.push(UNCLASSIFIED);
  const rows = rowNames.map((row) => ({
    row,
    spent: -(byRow.get(row)?.total ?? 0),
    budget: budgetByRow.get(row) ?? null,
    count: byRow.get(row)?.count ?? 0,
  }));
  const income = INCOME_ROWS.map((row) => ({ row: row as Row, amount: byRow.get(row)?.total ?? 0 }));

  return {
    month,
    rows,
    income,
    spentTotal: rows.reduce((s, r) => s + r.spent, 0),
    budgetTotal: rows.reduce((s, r) => s + (r.budget ?? 0), 0),
    incomeTotal: income.reduce((s, r) => s + r.amount, 0),
  };
}

export async function getBudgets(): Promise<Map<string, number>> {
  const { results } = await getDB().prepare("SELECT row, amount FROM budgets").all<{ row: string; amount: number }>();
  return new Map(results.map((b) => [b.row, b.amount]));
}

export async function saveBudgets(budgets: { row: string; amount: number | null }[]): Promise<void> {
  const db = getDB();
  const allowed = new Set<string>(EXPENSE_ROWS);
  const statements = budgets
    .filter((b) => allowed.has(b.row))
    .map((b) =>
      b.amount === null
        ? db.prepare("DELETE FROM budgets WHERE row = ?").bind(b.row)
        : db
            .prepare(
              `INSERT INTO budgets (row, amount) VALUES (?, ?)
               ON CONFLICT(row) DO UPDATE SET amount = excluded.amount, updated_at = datetime('now')`,
            )
            .bind(b.row, Math.round(b.amount)),
    );
  if (statements.length > 0) await db.batch(statements);
}

export async function getLastImport() {
  return getDB()
    .prepare("SELECT file_name, row_count, date_from, date_to, imported_at FROM imports ORDER BY id DESC LIMIT 1")
    .first<{ file_name: string; row_count: number; date_from: string; date_to: string; imported_at: string }>();
}

export async function getMonthTransactions(month: string, row: string) {
  const { results } = await getDB()
    .prepare(
      `SELECT date, content, amount, middle_category FROM transactions
       WHERE date LIKE ? AND row = ? AND is_target = 1 AND is_transfer = 0 ORDER BY date DESC`,
    )
    .bind(`${month}-%`, row)
    .all<{ date: string; content: string; amount: number; middle_category: string }>();
  return results;
}

export { isIncomeRow };
