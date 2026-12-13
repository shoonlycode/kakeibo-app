import ImportForm from "./ImportForm";

export default function ImportPage() {
  return (
    <div className="space-y-4">
      <h1 className="text-lg font-bold">MFのCSVを取り込む</h1>
      <ol className="list-decimal space-y-1 pl-5 text-sm text-neutral-700">
        <li>マネーフォワードMEの「家計簿」→「入出金」を開く</li>
        <li>月を選んで「ダウンロード」→「CSVファイル」</li>
        <li>下でそのファイルを選ぶ（何か月分かまとめて選べます）</li>
      </ol>
      <p className="text-xs text-neutral-500">同じ明細を何回取り込んでも重なりません（MFの明細IDで上書きします）。</p>
      <ImportForm />
    </div>
  );
}
