import Link from "next/link";
import { getLastImport, getMonthSummary } from "@/lib/db";
import { isMonth, shiftMonth, todayJst, yen } from "@/lib/month";

export default async function Home({ searchParams }: PageProps<"/">) {
  const params = await searchParams;
  const today = todayJst();
  const month = isMonth(params.month) ? params.month : today.month;
  const isThisMonth = month === today.month;

  const [summary, lastImport] = await Promise.all([getMonthSummary(month), getLastImport()]);
  const remaining = summary.budgetTotal - summary.spentTotal;
  const daysLeft = isThisMonth ? today.daysInMonth - today.day + 1 : 0;
  const [y, m] = month.split("-");

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <Link href={`/?month=${shiftMonth(month, -1)}`} className="px-2 text-neutral-500">
          ← 前の月
        </Link>
        <h1 className="text-lg font-bold">
          {y}年{Number(m)}月
        </h1>
        <Link href={`/?month=${shiftMonth(month, 1)}`} className="px-2 text-neutral-500">
          次の月 →
        </Link>
      </div>

      <section className="rounded-xl bg-white p-5 shadow-sm">
        {summary.budgetTotal === 0 ? (
          <p className="text-neutral-600">
            予算がまだありません。<Link href="/budget" className="text-blue-600 underline">予算を入れる</Link>
            と「あといくら使えるか」が出ます。
          </p>
        ) : (
          <>
            <p className="text-sm text-neutral-500">{isThisMonth ? "今月あと使えるお金" : "予算の残り"}</p>
            <p className={`text-4xl font-bold ${remaining < 0 ? "text-red-600" : ""}`}>{yen(remaining)}</p>
            {isThisMonth && remaining > 0 && (
              <p className="mt-1 text-sm text-neutral-600">
                残り{daysLeft}日 → 1日あたり {yen(Math.floor(remaining / daysLeft))}
              </p>
            )}
            {remaining < 0 && <p className="mt-1 text-sm text-red-600">予算をこえています</p>}
          </>
        )}
        <div className="mt-4 grid grid-cols-3 gap-2 text-center text-sm">
          <div>
            <p className="text-neutral-500">使った</p>
            <p className="font-semibold">{yen(summary.spentTotal)}</p>
          </div>
          <div>
            <p className="text-neutral-500">予算</p>
            <p className="font-semibold">{yen(summary.budgetTotal)}</p>
          </div>
          <div>
            <p className="text-neutral-500">収入</p>
            <p className="font-semibold">{yen(summary.incomeTotal)}</p>
          </div>
        </div>
      </section>

      <section className="overflow-hidden rounded-xl bg-white shadow-sm">
        <table className="w-full text-sm">
          <thead className="bg-neutral-100 text-neutral-600">
            <tr>
              <th className="px-3 py-2 text-left font-medium">項目</th>
              <th className="px-3 py-2 text-right font-medium">使った</th>
              <th className="px-3 py-2 text-right font-medium">予算</th>
              <th className="px-3 py-2 text-right font-medium">残り</th>
            </tr>
          </thead>
          <tbody>
            {summary.rows.map((r) => {
              const left = r.budget === null ? null : r.budget - r.spent;
              const over = left !== null && left < 0;
              return (
                <tr key={r.row} className={`border-t border-neutral-100 ${over ? "bg-red-50" : ""}`}>
                  <td className="px-3 py-2">
                    {r.row}
                    {r.count > 0 && <span className="ml-1 text-xs text-neutral-400">{r.count}件</span>}
                  </td>
                  <td className="px-3 py-2 text-right tabular-nums">{r.spent === 0 ? "-" : yen(r.spent)}</td>
                  <td className="px-3 py-2 text-right tabular-nums text-neutral-500">
                    {r.budget === null ? "-" : yen(r.budget)}
                  </td>
                  <td className={`px-3 py-2 text-right tabular-nums ${over ? "font-semibold text-red-600" : ""}`}>
                    {left === null ? "-" : yen(left)}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </section>

      <p className="text-xs text-neutral-500">
        支払った月で数えています（MFで「計算対象」で、振替ではない明細）。
        {lastImport
          ? ` 最後の取り込み：${lastImport.imported_at.slice(0, 10)}（${lastImport.date_from}〜${lastImport.date_to}の${lastImport.row_count}件）`
          : " まだ明細がありません。CSV取り込みから入れてください。"}
      </p>
    </div>
  );
}
