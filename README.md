# Node Plot — Visual Story Planner for VS Code

[日本語の使い方](README.ja.md)

Plan a novel, screenplay or branching story on a canvas. Connect a clue to the scene that plants it and the scene that pays it off. Node Plot flags missing connections so you can catch loose ends before you draft.

![A watch found in an empty workshop leads to a hidden room in a clock tower. The timeline shows the rise in tension.](assets/editor-en.png)

## Start with a story

1. Open a folder in VS Code. Run **Node Plot: Create Plot File (.nplot)** from the Command Palette and save the file.
2. Explore the sample mystery. Open **Timeline** to see scene order, tension and missing setups or payoffs.
3. Double-click empty space to add a note. Use the card menu to turn it into a scene, character, clue or item.
4. Drag from an output on the right to a matching input on the left. Connect **Setup** on one scene to a clue, then connect the clue to **Payoff** on another scene.
5. Select **Export MD** to save a Markdown outline with scene details, characters and a setup and payoff checklist.

Run **Node Plot: Enable for This Folder** to use the project sidebar. Individual `.nplot` files also work on their own.

## Follow a thread

| Socket | What it connects |
| --- | --- |
| ▶ Story flow | Scenes in sequence, including alternate routes |
| ● Characters | A character and the scenes they appear in |
| ◆ Setup and payoff | A clue and its introduction or resolution |
| ■ Conditions and items | Items, requirements and changes in state |

Select a node and turn on **Trace** to highlight related nodes. Use nested frames to move a chapter or a group of characters together. Mark ideas **Final**, **Draft** or **Unsorted** to filter the canvas. Assign each scene a tension value from −5 to +5 to chart the story’s rhythm.

The checklist checks connections you draw. It cannot infer plot holes from manuscript text.

## Capture dialogue before you know where it goes

Open **Dialogue** or run **Node Plot: Capture Dialogue** while writing. Paste several lines into the Dialogue Bank using existing character names.

```text
Akira: "The hands are moving backward." // At the workbench
Mira “Have you checked the date?”
“Look again.” (quietly)
```

Drag a line to a scene to try it there. Shift-drop to place it. Click a scene to arrange the conversation across speakers. Double-click a line to edit it.

![Dialogue grouped by speaker with possible and confirmed scenes](assets/lines-en.png)

## Check who appears in each scene

Open **Matrix** and click a cell to add or remove an appearance. A solid dot marks an appearance, a double circle marks a viewpoint character, and an empty circle marks a viewpoint without an appearance link. Separate multiple POV names with a slash.

![Character appearances and POV by scene](assets/matrix-en.png)

## Canvas controls

| Action | Control |
| --- | --- |
| Pan or zoom | Drag empty space or use the mouse wheel to zoom |
| Select several nodes | Shift-drag, Shift-click or Ctrl/Cmd-click |
| Rename a card or frame | Double-click its title |
| Resize | Drag a card’s right edge or a frame’s edge or corner |
| Duplicate, select all, undo | Ctrl/Cmd+D, Ctrl/Cmd+A, Ctrl/Cmd+Z |
| Delete or deselect | Delete or Backspace, Esc to deselect |

## Files and backups

Plots are UTF-8 JSON files with the `.nplot` extension. Use **JSON** to inspect the source. **Restore** lets you compare automatic backups side by side or inspect a JSON diff before restoring. Backups are stored in extension storage outside the project.

Set a relative manuscript path such as `chapters/opening.md` in a scene’s inspector to open or create the file. New Markdown manuscripts start with the scene title as a heading.

[Genkou Sheet](https://marketplace.visualstudio.com/items?itemName=moha358.genkou-sheet) is an optional companion for Japanese manuscript paper. With the extension installed and a `.genkou.json` beside the plot, you can open manuscripts in Genkou Sheet and sync their order. Sync does not create a configuration file.

## Language and settings

Node Plot follows the VS Code display language. Japanese uses the Japanese interface. All other languages use English. Changing the interface language preserves saved titles, text and socket labels.

| Setting | Default |
| --- | --- |
| `nodePlot.enabled` | `false` |
| `nodePlot.theme` | `dark` (also `light` and `sepia`) |
| `nodePlot.snapToGrid` | `true` |
| `nodePlot.gridSize` | `20` pixels |
| `nodePlot.backup.enabled` | `true` |
| `nodePlot.backup.intervalMinutes` | `5` |
| `nodePlot.backup.maxSnapshots` | `50` per file |

[Report an issue](https://github.com/moha358/node_plot/issues) · [MIT license](LICENSE)
