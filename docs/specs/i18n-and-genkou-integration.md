# 多言語化（英語版）と Genkou Sheet 連携の再設計 — 調査・考察

* **Status:** v0.2.0 実装済み / 2026-12-14
* 以下は実装前の調査記録。実装ではマニフェストに package.nls、ホスト・Webview・コアに共通の localize を使用。原稿の既定拡張子設定と結合出力は対象外。
* **関連:** [ADR-004](../../.memory/decisions.md)（genkou_sheet 連携設計）, ADR-009（本ドキュメントの提案）
* **スコープ:** node_plot のみ多言語化する。genkou_sheet は日本語専用のまま（理由は §1）。

---

## 1. 背景と方針

* node_plot は「付箋ノード・ソケット・伏線管理・登場表・セリフ棚」という**言語に依存しない構想ツール**であり、英語版があれば英語圏の書き手にもそのまま有用。
* genkou_sheet は 1マス1文字の格子・縦書き・禁則処理・青空文庫ルビ・400字詰め換算という**日本語原稿専用のコンセプト**で、英語化しても英文執筆には使えない。よって多言語化の対象外とする。
* 論点は「node_plot を英語化したとき、genkou_sheet 連携をどう扱うか」。
  **結論: 連携を UI 言語で出し分けるのではなく、Genkou Sheet の導入有無で出し分ける（オプショナルアドオン化）。**

---

## 2. 多言語化の現状調査

* i18n 基盤は無し（`vscode.l10n` / `package.nls.json` / 文言辞書いずれも未使用）。日本語がハードコードされている。
* 日本語を含む非コメント行は約 500 行。多い順に `InspectorPanel.ts`(108), `serializer.ts`(46), `extension.ts`(40), `LineShelfView.ts`(39), `Toolbar.ts`(33), `graphEngine.ts`(30), `InteractionController.ts`(25), `exportService.ts`(22), `theme.ts`(20)。
* 文言は 3 層に分かれる:
  | 層 | 対象 | 手段 |
  | :--- | :--- | :--- |
  | マニフェスト | コマンド名・設定説明・ビュー名 | `package.nls.json`（英語・既定）＋ `package.nls.ja.json` |
  | 拡張ホスト | 通知・QuickPick・保存ダイアログ等 | `vscode.l10n.t()` ＋ `l10n/bundle.l10n.ja.json`（engines `^1.85` で利用可） |
  | Webview | ツールバー・インスペクタ・セリフ棚等 | 独自辞書。ホストが `vscode.env.language` に応じた辞書を初期メッセージで渡す |
* 表示言語は VS Code の表示言語に自動追従させる（独自設定は不要）。

### 2.1 単純な文言置換で済まない箇所

1. **ファイルに保存される既定値**
   ソケットラベル（「伏線提示」等）・新規ノード名・初期サンプル（アキラの銀時計）は作成時に `.nplot` に書き込まれる（[graphEngine.ts](../../src/core/graphEngine.ts) L20-65, [serializer.ts](../../src/core/serializer.ts) L48-）。
   → 多言語化で変わるのは**新規作成分のみ**。既存ファイルの日本語ラベルはユーザーデータとしてそのまま残す（マイグレーションしない）。英語用の初期サンプルを別途用意する。
2. **セリフ棚のパース規則が日本語表記前提**
   `「」『』` と全角コロン `：` を前提にしている（[lineShelf.ts](../../src/core/lineShelf.ts) L307-348）。
   → 英語用に `"…"` / `“…”` および `Name: "…"` を受理する拡張が必要（翻訳ではなく機能追加。既存の日本語記法は維持）。
3. **確定度のタグ別名表が日本語のみ**（[theme.ts](../../src/core/theme.ts) `CERTAINTY_TAG_ALIASES`）
   → `decided` / `final` / `draft` / `idea` / `todo` 等の英語別名を追加。
4. **伏線チェックの肩書き除去が日本語のみ**（[plotAnalyzer.ts](../../src/core/plotAnalyzer.ts) L286 `主人公|視点`）
   → `Protagonist|POV` 等を追加。
5. Markdown 構成案出力の見出し語、新規原稿テンプレート（§3 B）。

---

## 3. Genkou Sheet 連携の現状

連携は node_plot → genkou_sheet の一方向（genkou_sheet 側は node_plot を参照していない）。

| # | 機能 | 実装箇所 | Genkou 依存度 |
| :--- | :--- | :--- | :--- |
| 1 | シーンに原稿ファイルパス `manuscriptPath` を紐付け | `types.ts` / `InspectorPanel.ts` / `NodeCard.ts` | **なし**（汎用のファイル紐付け） |
| 2 | 「原稿を開く／作成」 | `plotEditorProvider.ts` `handleOpenManuscript` | 弱。`.genkou.json` があれば `genkouSheet.editor` で開き、失敗時は通常エディタ。ただし新規ファイルの中身が `　タイトル\n\n　`（全角字下げ）で**日本語の慣習** |
| 3 | セリフ書き留め時、開いている原稿からシーンを推定 | `lineShelf.ts` `findSceneByManuscriptFile` | **なし**（どのエディタでも動く） |
| 4 | 「Genkou同期」: 時系列シーン順を `.genkou.json` の `files`/`order` へ書き込み | `exportService.ts` `syncSceneOrderToGenkouFile` | **強**。しかも `.genkou.json` が無くても**新規作成してしまう** |
| 5 | `.genkou.json` があればプロット機能も有効 | `extension.ts` `updateFolderContext` | 便宜上の相乗り |

**観察:** 1〜3 は「プロット ⇔ 原稿ファイル」の汎用リンクで、英語の書き手にも価値がある。Genkou 固有なのは 4 と、2 の「Genkou で開く」部分だけ。

---

## 4. 提案

### A. Genkou の導入検出（必須）
* `vscode.extensions.getExtension('moha358.genkou-sheet')` で導入有無を判定し、context key `nodePlot.genkouAvailable` を設定する（拡張のインストール／アンインストール時は `vscode.extensions.onDidChange` で更新）。
* 「Genkou同期」ボタン・コマンドは `nodePlot.genkouAvailable` のときのみ表示（ツールバーはホストから初期メッセージでフラグを渡す）。
* `.genkou.json` が存在しないフォルダーでは同期で**新規作成しない**（現状の副作用を廃止）。
* 判定は UI 言語と独立させる。日本語 UI でも Genkou 未導入なら出さない、英語 UI でも導入済みなら出す。

### B. 原稿リンクを汎用機能として正式化（必須）
* 「原稿を開く」: Genkou 導入済み かつ `.genkou.json` あり → Genkou で開く。それ以外 → 通常エディタ（現状のフォールバックを仕様化）。
* 新規原稿テンプレート: Genkou で開く場合のみ全角字下げ。それ以外は空、`.md` なら `# タイトル\n\n`。
* 原稿の既定拡張子を設定化（`nodePlot.manuscript.defaultExtension`: `txt` | `md`）。`manuscriptPath` 未指定時の自動命名（現状 `${node.id}.txt`）に使う。

### C. 汎用の「シーン順に原稿を結合して書き出す」（任意）
* 時系列フロー順（`computeSceneOrder`）に各シーンの原稿ファイルを連結し、1 つの `.md` / `.txt` として保存する（Scrivener の Compile 相当）。
* Genkou の順序同期が日本語ユーザーに与えている価値を、Genkou 非利用者にも提供する代替機能。英語版の価値が一段上がるが、多言語化とは別の作業量になる。

### D. 文書・表記
* 英語 README では Genkou Sheet を「日本語の原稿用紙で書く人向けのコンパニオン拡張」として 1 段落で紹介するに留める。
* UI 表記「Genkou同期」は何と同期するか分かる名前に（英: `Sync order to Genkou Sheet`）。
* `package.json` の `description` / `keywords` は英語を既定にし、日本語は `package.nls.ja.json` 側へ。

---

## 5. 未決事項

1. **C（結合書き出し）を今回のスコープに含めるか。**
2. **§3 #5（`.genkou.json` でプロット機能も有効化）を残すか。** 英語ユーザーへの実害はなく、残す方向で考えている。
3. セリフ棚の英語記法をどこまで受理するか（`"…"` のみ／スマートクォート／`Name: line` の引用符なし形式）。

## 6. 想定作業順（参考）

1. i18n 基盤（`package.nls*.json`, `l10n/`, Webview 辞書の受け渡し）を先に作る。
2. A・B（連携の出し分けと汎用化）。多言語化と同時に行うのが自然で小規模。
3. 文言の置換（Host → Webview の順）。
4. §2.1 の 2〜4（英語記法・別名の追加、テスト追加）と英語初期サンプル。
5. （採用時）C。
6. 英語 README / マーケットプレイス用メタデータ。
