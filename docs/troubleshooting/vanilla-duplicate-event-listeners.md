# トラブルシューティング: Vanilla 版で1回のクリックが複数回処理される

## 問題の概要

- `vanilla-button`: 1回のクリックで `button-click` が2回発火する
- `vanilla-dropdown`: 最初のクリックで開かない（開いてすぐ閉じる）
- `my-counter`: 取り外して付け直すと、1回のクリックで2以上増える

## 発生状況

- **環境**: すべての環境
- **タイミング**: 接続直後（ボタン・ドロップダウン）、再接続後（カウンター）
- **原因**: 同じ要素にイベントリスナーが重複して登録される

## 根本原因

- ボタンとドロップダウンは、`render()` の末尾と `connectedCallback` の両方で `setupEventListeners()` を呼んでいた。属性を変えると `render()` が要素を作り直して登録が1つに戻るため、気づきにくい。
- カウンターは、`connectedCallback` で Shadow Root にリスナーを足していた。Shadow Root は取り外しても残るので、接続のたびに増える。

## 解決策

リスナーは、登録先の要素を作る場所で1回だけ登録する。

- `render()` で作り直す要素 → `render()` の中だけで登録する
- Shadow Root → `constructor` で登録する（`connectedCallback` は複数回呼ばれる）

`packages/vanilla/test/listeners.test.js` で3つの動作を確認している。

## まとめ

- **問題**: 1回のクリックが複数回処理される
- **原因**: リスナーの重複登録
- **解決**: 登録先の要素を作る場所で1回だけ登録する
- **結果**: 接続直後も再接続後も、1回のクリックは1回だけ処理される

## 関連ドキュメント

- [Dropdown のイベント伝播問題](./dropdown-event-propagation.md)
