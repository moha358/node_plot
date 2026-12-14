import { localize } from '../locale';
import * as fs from 'node:fs';
import * as path from 'node:path';
import { computeFrameHierarchy, getNodeFramePath } from '../core/frameLayout';
import { CERTAINTY_META } from '../core/theme';
import {
  computeSceneOrder,
  detectUnresolvedForeshadows,
  getForeshadowNodeStatus,
  getSceneConnectedElements,
} from '../core/plotAnalyzer';
import { PlotDocument } from '../core/types';

/**
 * プロットドキュメントから時系列順の構成案（Markdown）を生成する。
 * `genkou_sheet` での執筆時のリファレンスや構成チェックシートとしてそのまま利用できる。
 */
export function generateMarkdownOutline(doc: PlotDocument): string {
  const lines: string[] = [];
  lines.push(`# ${doc.title || localize('Story outline', '物語プロット構成案')}`);
  lines.push('');

  if (doc.synopsis.trim()) {
    lines.push(localize('## Logline and synopsis', '## ログライン・あらすじ'));
    lines.push(doc.synopsis.trim());
    lines.push('');
  }

  const hierarchy = computeFrameHierarchy(doc);
  const characters = doc.nodes.filter((n) => n.category === 'character');
  if (characters.length > 0) {
    lines.push(localize('## Characters', '## 登場人物一覧'));
    for (const c of characters) {
      const role = c.characterParams?.role ? localize(' ({0})', '（{0}）', c.characterParams.role) : '';
      lines.push(`### ${c.title}${role}`);
      const groupPath = getNodeFramePath(doc, c.id, hierarchy);
      if (groupPath.length > 0) {
        lines.push(localize('- **Group:** {0}', '- **所属:** {0}', groupPath.map((f) => f.title).join(' › ')));
      }
      if (c.certainty) {
        lines.push(localize('- **Certainty:** {0}', '- **確定度:** {0}', CERTAINTY_META[c.certainty].label));
      }
      if (c.body.trim()) {
        lines.push(c.body.trim());
      }
      if (c.characterParams?.goal) {
        lines.push(localize('- **Goal:** {0}', '- **目的・動機:** {0}', c.characterParams.goal));
      }
      if (c.characterParams?.flaw) {
        lines.push(localize('- **Inner conflict:** {0}', '- **秘密・葛藤:** {0}', c.characterParams.flaw));
      }
      for (const cp of c.customParams) {
        lines.push(`- **${cp.key}:** ${cp.value}`);
      }
      lines.push('');
    }
  }

  const { orderedScenes, hasCycle } = computeSceneOrder(doc);
  lines.push(localize('## Scene outline', '## 時系列シーン構成'));
  if (hasCycle) {
    lines.push(localize('> [!WARNING] Scene connections form a loop.', '> [!WARNING] シーンのフロー接続に循環（ループ）が含まれています。'));
    lines.push('');
  }

  if (orderedScenes.length === 0) {
    lines.push(localize('_No scenes yet._', '_シーンノードがありません。_'));
    lines.push('');
  } else {
    orderedScenes.forEach((scene, idx) => {
      const sp = scene.sceneParams;
      const chapterPrefix = sp?.chapter ? `[${sp.chapter}] ` : '';
      lines.push(`### ${idx + 1}. ${chapterPrefix}${scene.title}`);

      const metaParts: string[] = [];
      if (sp?.timepoint) {
        metaParts.push(localize('Story time: {0}', '作中時間: {0}', sp.timepoint));
      }
      if (sp?.pov) {
        metaParts.push(localize('POV: {0}', '視点: {0}', sp.pov));
      }
      if (typeof sp?.tension === 'number') {
        metaParts.push(localize('Tension: {0}', 'テンション: {0}', sp.tension > 0 ? `+${sp.tension}` : sp.tension));
      }
      if (sp?.status) {
        metaParts.push(localize('Status: {0}', '状態: {0}', sp.status));
      }
      if (scene.certainty) {
        metaParts.push(localize('Certainty: {0}', '確定度: {0}', CERTAINTY_META[scene.certainty].label));
      }
      if (sp?.manuscriptPath) {
        metaParts.push(localize('Manuscript: `{0}`', '原稿: `{0}`', sp.manuscriptPath));
      }
      if (metaParts.length > 0) {
        lines.push(`- ${metaParts.join(' / ')}`);
      }

      const connected = getSceneConnectedElements(doc, scene.id);
      if (connected.characters.length > 0) {
        lines.push(localize('- **Characters:** {0}', '- **登場人物:** {0}', connected.characters.map((c) => c.title).join(localize(', ', '、'))));
      }
      if (connected.items.length > 0) {
        lines.push(localize('- **Items and conditions:** {0}', '- **関連アイテム・条件:** {0}', connected.items.map((i) => i.title).join(localize(', ', '、'))));
      }
      if (connected.plantedForeshadows.length > 0) {
        lines.push(localize('- **Setups:** {0}', '- **張る伏線:** {0}', connected.plantedForeshadows.join(localize(', ', '、'))));
      }
      if (connected.resolvedForeshadows.length > 0) {
        lines.push(localize('- **Payoffs:** {0}', '- **回収する伏線:** {0}', connected.resolvedForeshadows.join(localize(', ', '、'))));
      }

      for (const cp of scene.customParams) {
        lines.push(`- **${cp.key}:** ${cp.value}`);
      }

      if (scene.body.trim()) {
        lines.push('');
        lines.push(scene.body.trim());
      }
      lines.push('');
    });
  }

  const foreshadowNodes = doc.nodes.filter((n) => n.category === 'foreshadow');
  const unresolvedList = detectUnresolvedForeshadows(doc);
  if (foreshadowNodes.length > 0 || unresolvedList.length > 0) {
    lines.push(localize('## Setup and payoff checklist', '## 伏線・謎チェックリスト'));
    for (const f of foreshadowNodes) {
      const status = getForeshadowNodeStatus(doc, f.id);
      const mark = status === 'resolved' ? '[x]' : '[ ]';
      const statusText =
        status === 'resolved' ? localize('Resolved', '回収済') : status === 'unresolved' ? localize('Missing payoff', '未回収') : localize('Missing setup', '未提示');
      lines.push(`- ${mark} **${f.title}** ${localize('({0})', '（{0}）', statusText)}: ${f.body.trim()}`);
    }
    for (const u of unresolvedList) {
      if (u.kind === 'scene_plant_unconnected') {
        lines.push(`- [ ] **${u.title}** ${localize('({0})', '（{0}）', u.statusLabel)}`);
      }
    }
    lines.push('');
  }

  return lines.join('\n');
}

/**
 * 時系列ソートされたシーンノードの `manuscriptPath` 順序を `.genkou.json` の原稿順序リストへ同期する。
 */
export function syncSceneOrderToGenkouFile(
  folderPath: string,
  doc: PlotDocument
): { genkouJsonPath: string; orderedFiles: string[] } {
  const { orderedScenes } = computeSceneOrder(doc);
  const sceneFiles: string[] = [];
  for (const scene of orderedScenes) {
    const rel = scene.sceneParams?.manuscriptPath?.trim();
    if (rel && !sceneFiles.includes(rel)) {
      sceneFiles.push(rel);
    }
  }

  const genkouJsonPath = path.join(folderPath, '.genkou.json');
  const rawObj = JSON.parse(fs.readFileSync(genkouJsonPath, 'utf8')) as Record<string, unknown>;
  if (!rawObj || typeof rawObj !== 'object' || Array.isArray(rawObj)) {
    throw new Error(localize('Invalid .genkou.json object.', '.genkou.json がオブジェクトではありません。'));
  }

  const existingFiles = Array.isArray(rawObj.files)
    ? rawObj.files.filter((x): x is string => typeof x === 'string')
    : [];
  const existingOrder = Array.isArray(rawObj.order)
    ? rawObj.order.filter((x): x is string => typeof x === 'string')
    : [];

  const mergedOrder = [...sceneFiles];
  for (const existing of [...existingFiles, ...existingOrder]) {
    if (!mergedOrder.includes(existing)) {
      mergedOrder.push(existing);
    }
  }

  if (typeof rawObj.version !== 'number') {
    rawObj.version = 1;
  }
  if (typeof rawObj.title !== 'string' || !rawObj.title) {
    rawObj.title = doc.title || path.basename(folderPath);
  }
  rawObj.files = mergedOrder;
  rawObj.order = mergedOrder;
  fs.writeFileSync(genkouJsonPath, JSON.stringify(rawObj, null, 2) + '\n', 'utf8');

  return {
    genkouJsonPath,
    orderedFiles: mergedOrder,
  };
}

/**
 * ワークスペース外のパストラバーサルを防止しつつ原稿ファイルの絶対パスを解決する。
 */
export function resolveSafeManuscriptPath(folderPath: string, manuscriptPath: string): string | null {
  const cleaned = manuscriptPath.trim().replace(/^[/\\]+/, '');
  if (!cleaned) {
    return null;
  }
  const rootResolved = path.resolve(folderPath);
  const targetResolved = path.resolve(rootResolved, cleaned);
  if (
    targetResolved !== rootResolved &&
    !targetResolved.startsWith(rootResolved + path.sep)
  ) {
    return null;
  }
  return targetResolved;
}
