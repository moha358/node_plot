import { localize } from '../locale';
import * as vscode from 'vscode';
import { summarizePlotStats } from '../core/plotAnalyzer';
import { parsePlotDocument } from '../core/serializer';

export class StatusBarProvider implements vscode.Disposable {
  private readonly item: vscode.StatusBarItem;

  constructor() {
    this.item = vscode.window.createStatusBarItem(vscode.StatusBarAlignment.Right, 100);
    this.item.command = 'nodePlot.exportMarkdown';
  }

  public updateForDocument(document: vscode.TextDocument | undefined): void {
    if (!document || !document.fileName.endsWith('.nplot')) {
      this.item.hide();
      return;
    }

    const plotDoc = parsePlotDocument(document.getText());
    const stats = summarizePlotStats(plotDoc);

    const hintBadge =
      stats.unresolvedForeshadowCount > 0
        ? localize('$(warning) Open threads: {0}', '$(warning) 未回収伏線:{0}', stats.unresolvedForeshadowCount)
        : localize('$(check) All threads linked', '$(check) 伏線OK');

    this.item.text = localize('$(type-hierarchy-sub) Scenes: {0} / Characters: {1} / {2}', '$(type-hierarchy-sub) シーン:{0} / 人物:{1} / {2}', stats.sceneCount, stats.characterCount, hintBadge);
    this.item.tooltip = localize('Node Plot: {0} nodes. Click to export a Markdown outline.', 'Node Plot: 総ノード {0}件（クリックで時系列構成案をMarkdown出力）', stats.totalNodes);
    this.item.show();
  }

  public dispose(): void {
    this.item.dispose();
  }
}
