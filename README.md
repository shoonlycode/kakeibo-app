# kakeibo-app（家計管理アプリ）

自分専用の家計管理ウェブアプリ。マネーフォワードME（MF）のCSVを取り込み、家計管理表（スプレッドシート）と同じ項目で今月の支出と「あといくら使えるか」を出す。

## できること（最初の版）

- MFの入出金明細CSV（Shift_JIS）を取り込む（同じ明細を何回入れても重ならない）
- 支払った月で、表の行（自炊・外食・家賃…）ごとに合計する
  - MFで「計算対象」で、振替ではない明細だけを数える（割り勘の全額明細は計算対象外なので入らない）
- 項目ごとの予算を入れて、今月あといくら・1日あたりいくら使えるかを出す

## 構成

- Next.js（OpenNextでCloudflare Workersに載せる）
- データベース：Cloudflare D1（`kakeibo-db`、バインディング名 `DB`）
- ログイン：Cloudflare Access（アプリにはログインのコードを書かない）
- 公開：GitHubの`main`にpushすると、CloudflareのWorkers Buildsが自動でビルド・公開する
  - ビルドコマンド：`npx opennextjs-cloudflare build`
  - デプロイコマンド：`npx wrangler d1 migrations apply DB --remote && npx opennextjs-cloudflare deploy`

## ファイル

- `lib/importers/mf-csv.ts`：MFのCSVを読む部分。将来MFのAPIなどが使えるようになったら、ここと同じ形を返す取り込み方を足す
- `lib/categories.ts`：MFの中項目（★外食など）→ 表の行への変換ルール
- `lib/db.ts`：D1の読み書き
- `migrations/`：D1のテーブル

## 自分のパソコンで動かす

```powershell
npm install
npm run db:migrate:local
npm run dev
```

ブラウザで http://localhost:3000 を開く。テストは `npm test`。
