"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

type Item = { row: string; amount: number | null };

export default function BudgetForm({ initial }: { initial: Item[] }) {
  const router = useRouter();
  const [values, setValues] = useState(() => initial.map((i) => (i.amount === null ? "" : String(i.amount))));
  const [message, setMessage] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const total = values.reduce((s, v) => s + (Number(v.replace(/,/g, "")) || 0), 0);

  async function save() {
    setBusy(true);
    setMessage(null);
    const budgets = initial.map((i, n) => {
      const v = values[n].replace(/,/g, "").trim();
      return { row: i.row, amount: v === "" ? null : Number(v) };
    });
    if (budgets.some((b) => b.amount !== null && (!Number.isFinite(b.amount) || b.amount < 0))) {
      setMessage("数字（0以上）で入れてください");
      setBusy(false);
      return;
    }
    const res = await fetch("/api/budgets", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ budgets }),
    });
    setBusy(false);
    if (res.ok) {
      setMessage("保存しました");
      router.refresh();
    } else {
      const data = (await res.json()) as { error?: string };
      setMessage(`エラー：${data.error ?? "保存できませんでした"}`);
    }
  }

  return (
    <div className="space-y-3 rounded-xl bg-white p-5 shadow-sm">
      {initial.map((item, n) => (
        <label key={item.row} className="flex items-center justify-between gap-3 text-sm">
          <span>{item.row}</span>
          <span className="flex items-center gap-1">
            <input
              inputMode="numeric"
              value={values[n]}
              onChange={(e) => setValues((v) => v.map((x, i) => (i === n ? e.target.value : x)))}
              className="w-32 rounded border border-neutral-300 px-2 py-1 text-right"
            />
            円
          </span>
        </label>
      ))}
      <p className="border-t pt-3 text-right text-sm font-semibold">合計 {total.toLocaleString("ja-JP")}円</p>
      <button
        onClick={save}
        disabled={busy}
        className="w-full rounded-lg bg-black py-2 text-white disabled:opacity-50"
      >
        {busy ? "保存中…" : "保存する"}
      </button>
      {message && <p className="text-sm">{message}</p>}
    </div>
  );
}
