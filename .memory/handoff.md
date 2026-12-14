# Multi-Agent Handoff & Session State (引き継ぎ・最新状態ログ)

> 各エージェントは作業開始時にこのファイルを読み、作業終了時（またはフェーズ完了時）に必ず最新状態を更新してください。

## 現在のステータス
* **現在フェーズ:** Phase 6（セリフ棚）最初の版を実装。公開は機能充実後の予定
* **最終更新:** 2026-11-15
* **ビルド状態:** `npm run build` 成功（`dist/extension.js` 34KB, `dist/webview.js` 55KB, `dist/globalTheme.css` 13KB）
* **テスト状態:** `npm test`（7スイート・40テスト PASS）、`npm run test:bundle`（2テスト PASS）

## 実装完了モジュール一覧
1. **Core 領域 (`src/core/`):**
   * `types.ts`: ノード種別（`note`, `scene`, `character`, `foreshadow`, `world_item`）、4種ソケット型（`flow`, `character`, `foreshadow`, `item`）、パラメータ、通信プロトコル型定義。
   * `theme.ts`: グローバルテーマ定義、ソケット型・ノード種別メタデータ、設定値サニタイザ。
   * `graphEngine.ts`: 付箋から構造化ノードへの昇格（`promoteNodeCategory`）、型安全なソケット接続検証（`canConnectSockets` / `connectSockets`）、カスタムソケット追加、関連トレースサブグラフ抽出。
   * `plotAnalyzer.ts`: 時系列トポロジカルソート（`computeSceneOrder`）、未回収伏線チェッカー（`detectUnresolvedForeshadows`）、テンション推移曲線算出（`computeTensionCurve`）。
   * `serializer.ts`: `.nplot` JSON パース・正規化、サンプル初期プロット生成、最小テキスト差分算出（`computeMinimalTextEdit`）。
2. **Services & Providers 領域 (`src/services/`, `src/providers/`, `src/extension.ts`):**
   * `workspaceService.ts`: 対象フォルダー有効化・解除（`.nplot.json` 管理、サンプル `story.nplot` 自動生成）。
   * `backupService.ts`: `globalStorageUri/backups/` への自動世代バックアップ。
   * `exportService.ts`: 時系列順の構成案（Markdown）出力、`.genkou.json` への原稿順序同期、パストラバーサル防止付きの原稿ファイル解決。
   * `plotEditorProvider.ts`: `CustomTextEditorProvider` 実装、CSP (`nonce`) 適用、`TextDocument` 双方向同期、`genkou_sheet` との原稿オープン連携。
   * `plotOutlineTreeProvider.ts` / `statusBarProvider.ts`: サイドバーでの時系列シーン・未回収伏線・登場人物ツリー表示、ステータスバー集計。
3. **Webview UI 領域 (`src/webview/`):**
   * `styles/globalTheme.css`: CSS Variables による一元管理スタイル（Dark / Light / Sepia テーマ、セマンティックズーム、関連トレース減光）。
   * `components/Toolbar.ts`, `CanvasViewport.ts`, `EdgeRenderer.ts`, `NodeCard.ts`, `InspectorPanel.ts`, `OutlinePanel.ts`, `InteractionController.ts`, `index.ts`.

## Phase 5 の要点（2026-11-15）
* UXレビュー: `docs/validation/ux-review-2026-11-15.md`（指摘と対応状況）。
* 新規: `src/core/frameLayout.ts`（枠の入れ子・所属・リサイズ・囲む・中身に合わせる）、`src/webview/components/AppearanceMatrixView.ts`（登場表）、`Toast.ts`、`inlineEdit.ts`。
* `CanvasViewport` は render / applyViewport / applyGeometry / applyDecorations の4段階描画。選択変更やパンで DOM を再構築しないこと（ダブルクリック編集が壊れる）。
* Webview 状態（`vscode.setState`）: viewport・非表示ワイヤー種別・パネル開閉・ビュー種別。
* 実機（F5）での最終確認はまだ。ヘッドレス Chrome＋VS Code API スタブで、実データ（52ノード/102エッジ）の操作テストは実施済み。

## Phase 6 の要点（2026-11-15）
* セリフ棚（ADR-008, 仕様は `docs/specs/node-graph-and-plot.md` §8）。コア `src/core/lineShelf.ts`、ビュー `src/webview/components/LineShelfView.ts`、ホストコマンド `src/providers/lineCaptureCommand.ts`。
* `removeNodes` / `removeNode` はセリフの参照も掃除する（`detachLinesFromNodes`）。ノードを消す処理を新設するときはこれを経由すること。
* Delete／Backspace によるノード削除はノード表示のときだけ有効にした（セリフ棚・登場表で見えないノードを消さないため）。
* セリフ棚の入力欄・話者選択は常設 DOM。再描画で作り直さないこと（入力途中の文字と IME が壊れる）。

## 次のステップ
* F5 でセリフ棚の実機確認：IME 確定 Enter で誤送信しないか、Webview 内の HTML5 ドラッグ＆ドロップ、`nodePlot.captureLine` の連続入力。
* T6-2（セリフ棚の続き）。
* F5（Extension Development Host）で実機確認：⌘Z と Webview のキー転送、コピー＆貼り付け、IME 入力中のインライン編集。
* `.memory/tasks.md` T5-7 の未着手候補から優先度を決めて着手。
* VS Code の Extension Development Host（F5）または VSIX パッケージ化による実機確認、および必要に応じた UI 微調整。

## 多言語化・Genkou 連携の検討（2026-12-03）
* 調査・考察を `docs/specs/i18n-and-genkou-integration.md` に記録（ADR-009 Proposed）。コード変更はまだ無し。
* 着手前に決めること: 結合書き出し（提案C）を含めるか、`.genkou.json` での有効化を残すか、セリフ棚の英語記法の範囲。

## 2026-12-14 v0.2.0
* 日英対応を実装。package.nls と src/locale.ts を使用。ホストと両 Webview はメタデータの読み込み前に表示言語を設定。保存済み文字列は翻訳しない。
* Genkou Sheet 同期には導入済みの拡張と既存の .genkou.json が必要。既定拡張子の設定と原稿結合は未実装。
* npm test 49件、npm run test:bundle 2件成功。Chromium で Webview の表示と Genkou ボタンの切り替えを確認。英語版 README と画面3点を追加。VSIX 作成済み、未公開。
