"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { MfCsvError, parseMfCsv } from "@/lib/importers/mf-csv";

export default function ImportForm() {
  const router = useRouter();
  const [message, setMessage] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function onChange(e: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files ?? []);
    if (files.length === 0) return;
    setBusy(true);
    setMessage(null);
    const results: string[] = [];
    try {
      for (const file of files) {
        // MFのCSVはShift_JIS
        const text = new TextDecoder("shift_jis").decode(await file.arrayBuffer());
        const transactions = parseMfCsv(text);
        const res = await fetch("/api/import", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ fileName: file.name, transactions }),
        });
        const data = (await res.json()) as { count?: number; error?: string };
        if (!res.ok) throw new Error(data.error ?? "取り込みに失敗しました");
        results.push(`${file.name}：${data.count}件`);
      }
      setMessage(`取り込みました。\n${results.join("\n")}`);
      router.refresh();
    } catch (err) {
      const reason = err instanceof MfCsvError || err instanceof Error ? err.message : String(err);
      setMessage(`エラー：${reason}${results.length ? `\n（ここまでは取り込み済み：${results.join("、")}）` : ""}`);
    } finally {
      setBusy(false);
      e.target.value = "";
    }
  }

  return (
    <div className="space-y-3 rounded-xl bg-white p-5 shadow-sm">
      <input type="file" accept=".csv,text/csv" multiple disabled={busy} onChange={onChange} className="text-sm" />
      {busy && <p className="text-sm text-neutral-500">取り込み中…</p>}
      {message && <p className="whitespace-pre-wrap text-sm">{message}</p>}
    </div>
  );
}
