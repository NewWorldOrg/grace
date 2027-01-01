# Grace

服薬管理アプリケーション「Grace」のフロントエンド。バックエンドは Sophia。

## 技術スタック

| レイヤー | 技術 |
|---|---|
| フレームワーク | Next.js 16 (App Router, Turbopack) |
| 言語 | TypeScript (strict mode) |
| UIライブラリ | shadcn/ui (Base UI、スタイルは base-rhea。部品と決まりは next-base の registry から取り込む) |
| スタイリング | Tailwind CSS v4 |
| アイコン | lucide-react |
| APIクライアント | openapi-fetch (OpenAPI specから型自動生成) |
| フォーム | react-hook-form + zod + `@hookform/resolvers` |
| コンポーネント開発 | Storybook 10 |
| パッケージマネージャ | Yarn |
| タスクランナー | Task (Taskfile.yml, Docker内で実行) |
| React | 19.x |

## コマンド

すべて Docker コンテナ内で `task` 経由で実行する。

| コマンド | 用途 |
|---|---|
| `task dev` | 開発サーバー起動 |
| `task build` | プロダクションビルド |
| `task lint` | ESLint + Prettier チェック |
| `task typecheck` | TypeScript 型チェック |
| `task storybook` | Storybook 起動 (port 6006) |
| `task codegen` | OpenAPI spec から型生成 |
| `task prettier` | Prettier 自動修正 |

## アーキテクチャ

### ディレクトリ構成

```
app/                        # Next.js App Router ルート
  layout.tsx                 # ルートレイアウト (ThemeProvider, グローバルCSS)
  page.tsx                   # ホーム (Server Component)
  auth/login/                # ログインページ
  dashboard/                 # ダッシュボード
  settings/                  # 設定ページ
  setup/                     # 初期登録ページ

components/
  ui/                        # shadcn/ui コンポーネント (CLI で生成、手動編集可)
  common/                    # 共通コンポーネント (DataTable, PaginatedTable 等)
  auth/login/                # ログイン関連コンポーネント
  layout/                    # AppShell (サイドナビゲーション付きレイアウト)
  setup/                     # 初期登録 (SetupPage, SetupForm)
  theme/                     # ThemeProvider (ダークモード管理)
  page-component/            # ページレベルのクライアントコンポーネント

lib/
  utils.ts                   # cn() (cn パッケージの再輸出)
  forms.ts                   # フォームの zod スキーマとエラーのまとめの補助
  format.ts                  # 日付・数・時刻の書き方 (next-base から取り込み)
  dateTime.ts                # 日時の書き方 (format.ts を使う)

client/
  apiClient.ts               # クライアントサイド API クライアント (useApiClient hook)
  serverApiClient.ts         # サーバーサイド API クライアント

repository/
  userRepository.ts          # ユーザーデータアクセス層
  types.ts                   # ClientType 定義

libs/
  api/generated/sophia.ts    # OpenAPI 自動生成型 (手動編集禁止)
  api/schema/                # OpenAPI spec JSON

utils/
  urls.ts                    # URL パス定数・ヘルパー

stories/                     # Storybook ストーリー
.storybook/                  # Storybook 設定
```

### データフェッチパターン

Server Component → API Client → Repository → Client Component (props経由)

```
Server Component (app/page.tsx)
  → createServerApiClient() (SSR_API_BASE_PATH 使用)
  → repository 関数でデータ取得
  → props で Client Component に渡す
```

- ルートページは Server Component でデータ取得
- `'use client'` はインタラクティブなコンポーネントにのみ使用
- Client Component での API 呼び出しはミューテーション（登録・更新）のみ

### Repository パターン

```typescript
export const userRepository = {
  async getCurrentUser(apiClient: ClientType) {
    const result = await apiClient.GET('/api/user')
    if (!result.data) return null
    return result.data.data
  },
}
```

- `repository/` に配置、ドメインごとにファイル分割
- 各メソッドは `ClientType` (openapi-fetch Client) を第一引数に取る
- API パスは必ず `/` 始まり
- レスポンスの null チェック必須
- サーバーサイド・クライアントサイド共通で使用（異なるクライアントインスタンス）

### API クライアント

- **サーバーサイド**: `createServerApiClient({ cookie })` — `SSR_API_BASE_PATH` 環境変数使用
- **クライアントサイド**: `useApiClient()` — React hook、`useMemo` で生成

### 型の導出

- API 型は `libs/api/generated/sophia.ts` から自動生成（`task codegen`）
- `client/api.d.ts` は手動編集禁止
- コンポーネントの props 型は `Awaited<ReturnType<typeof repository.method>>` パターンで導出

### Middleware

`middleware.ts` で以下を処理:

1. テーマ Cookie 読み取り → `x-theme-mode` リクエストヘッダー設定
2. サイドバー Cookie 読み取り → `x-sidebar-open` リクエストヘッダー設定
3. 認証チェック (API 経由でユーザー取得)
4. 未登録ユーザーの `/setup` リダイレクト

### テーマ (ダークモード)

- **Middleware**: Cookie (名前は `lib/theme.ts`) を読み取り、`x-theme-mode` ヘッダーに設定
- **Layout**: `headers()` でテーマ取得、`<html>` に `dark` クラスを SSR 時点で設定
- **ThemeProvider**: `initialMode` props で初期化、`document.documentElement` の `dark` クラスをトグル、Cookie に永続化
- **CSS カスタムプロパティ**: 色の値は `app/foundations.css` と `app/color-themes.css` にだけ置く (`globals.css` は読み込むだけ)
- **useEffect 禁止**: 初期値の遅延同期は厳禁。SSR で初期値を確定させること

### AppShell レイアウトシフト対策

サイドバーの開閉状態は Cookie (名前は `lib/sidebar.ts`) で永続化される。Middleware が Cookie を読み取り `x-sidebar-open` リクエストヘッダーに設定し、Server Component が `getInitialSidebarOpen()` で読み取って `AppShell` に `initialSidebarOpen` prop として渡す。これにより SSR 時点で正しい初期値が確定し、hydration 不一致によるレイアウトシフトを防止する (ThemeProvider と同一パターン)。

## コンポーネント設計

### ファイル命名規則

- **PascalCase** で命名: `SetupForm.tsx`, `LoginRequired.tsx`
- **Page コンポーネント**: `*Page.tsx` (`SetupPage.tsx`, `DashboardPage.tsx`)
- **フォーム/機能コンポーネント**: 機能名で命名 (`SetupForm.tsx`, `LoginRequired.tsx`)

### コンポーネント配置

- `components/{feature}/` — 機能ドメインごとにディレクトリ分割
- `components/layout/` — レイアウト関連 (AppShell)
- `components/theme/` — テーマ管理
- `app/{route}/` — ルート固有のページコンポーネント (SettingsPage.tsx)

### shadcn/ui + Tailwind CSS

- UIプリミティブは shadcn/ui (`components/ui/`) を使用
- 部品は next-base の registry から取り込む: `docker compose exec grace npx shadcn add @next-base/<item> --overwrite`
- Base UI の部品は `asChild` ではなく `render` で組み合わせる
- `components.json` で CLI のパスエイリアス設定 (`@/` ベース)
- アイコンは `lucide-react` を使用

#### レイアウトパターン

- ページレイアウト: `<div className="flex flex-col gap-5">`
- ヘッダー + アクション: `<div className="flex items-center justify-between">`
- セクション: shadcn `Card` + `CardHeader` + `CardContent`
- Card のネスト禁止

#### フォーム

- **`<form>` タグで囲む必須**
- react-hook-form の `Controller` の中に `Field` + `FieldLabel` + `FieldError` を置く。スキーマは `lib/forms.ts`
- 検査は送信のときだけ (`noValidate`、`required` を付けない)。エラーはフォームの上の `ErrorSummary` と欄の下の `FieldError` の両方に出す
- 保存できなかったときは `toast.error`、できたときは `toast.success`
- 最初のフィールドに `autoFocus`
- バリデーション失敗時は `ErrorSummary` にフォーカスが移る
- 任意フィールドのラベルに「(任意)」を付ける

#### ボタン

- Primary: shadcn `Button` (default variant)
- Secondary: `Button variant="outline"`
- Ghost: `Button variant="ghost"`
- ボタン間は `gap-2`

#### スペーシング

- Tailwind の `gap-*` を使用
- セクション間: `gap-5` (20px)
- フォームフィールド間: `gap-5` (縦) / `gap-3` (横)
- ボタン間: `gap-2` (8px)

#### テーブル

- `DataTable` コンポーネント (`components/common/DataTable.tsx`)
- `columnDefinitions` API: `{ id, header, cell: (item) => ReactNode }`
- `PaginatedTable`: DataTable + ページネーション + ページサイズ選択
- 空値はハイフン (-)
- 日付・日時・数は `lib/format.ts`・`lib/dateTime.ts` を通して書く
- `trackBy` でアイテムID指定

#### 色・アクセシビリティ

- shadcn CSS カスタムプロパティを使用 (`text-foreground`, `bg-background` 等)
- 生の Hex 値は使用禁止（recharts のチャートカラーを除く）
- 色だけで情報を伝えない（lucide アイコン・テキスト併用）

### スタイリング

- shadcn コンポーネントのスタイルはそのまま使用
- カスタムスタイルは Tailwind ユーティリティクラスで対応
- インラインスタイルは最小限に（動的な値のみ）

### Storybook

- すべてのページコンポーネントに Story を作成
- `stories/decorators.tsx` に共通デコレータ (`withAppShell`, `withThemeProvider`)
- ThemeProvider が必要なコンポーネントは `withThemeProvider` デコレータを使用

## コーディング規約

- **セミコロンなし、シングルクォート** (Prettier: `{ "semi": false, "singleQuote": true }`)
- **ESLint**: `next/core-web-vitals` 準拠
- **TypeScript**: strict mode、`baseUrl: "."`, `paths: { "@/*": ["./*"] }`
- **`react-hooks/exhaustive-deps`**: error レベルで検証
- **`'use client'`**: ページコンポーネントレベルでのみ使用

## Docker / インフラ

- **Dockerfile**: standalone 出力
- **compose.yml**: Traefik リバースプロキシ使用
  - アプリ: `grace.localhost` (port 3000)
  - Storybook: `grace-storybook.localhost` (port 6006)
  - 外部ネットワーク `docker_default` に接続
- **環境変数**: `NEXT_PUBLIC_API_BASE_PATH`, `SSR_API_BASE_PATH`

## 開発プロセス

PRベースの開発フローを厳守する。Claude が全工程を自律的に実行する。

### フロー

1. **開発**: 細かめのコミット
2. **PR作成**: Issue 単位
3. **セルフレビュー**: コードの品質・一貫性を確認
4. **受け入れテスト**: 以下を必ず実施
   - `task typecheck` / `task build` / `task lint` パス
   - Storybook の対象ストーリーを Playwright スクリーンショットで目視確認
   - 可能なら実アプリ (`grace.localhost`) も Playwright で確認
5. **マージ**: テスト合格後にマージ
6. **次へ**: master を pull して次のフェーズへ

### 環境ルール

- **Docker 内で実行**: `yarn`, `npx`, `build`, `lint` 等はすべて `docker compose exec grace` 経由
- **ホストマシンを汚さない**: node_modules の直接操作禁止
- **関連サービス**: Sophia (バックエンドAPI), Lily (Discord Bot) も Docker で起動
