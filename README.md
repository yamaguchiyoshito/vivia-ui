# vivia-ui

[リリース v0.3.0](https://github.com/yamaguchiyoshito/vivia-ui/releases/tag/v0.3.0) · [操作デモをダウンロード](https://github.com/yamaguchiyoshito/vivia-ui/releases/download/v0.3.0/controls-demo.html) · [CSS の入力](source.json) · [JavaScript の配布仕様](runtime.json)

vivia. の UI 部品をブラウザ標準の形式で配布します。配布先のアプリケーションは必要なファイルだけを版と SHA-256 で固定し、ローカルに同梱します。

| 資産 | 開発元 | Reader での利用 |
| --- | --- | --- |
| interface.css | packages/tokens | 44 個の CSS 変数。Reader は従来の v0.1.0 を維持 |
| ambient-clock.js | packages/motion | 可視時間の時計。ambient.js の時計部分のみ |
| frames.js | packages/motion | 描画待ちの共有キュー。frame-scheduler.js の単一 URL を維持 |
| fullscreen.js | packages/primitives | ネイティブ全画面と代替ダイアログ、解除時の復元 |
| control.js | packages/interface | 7種類のアイコン、node・control・setIcon。履歴・配置・画面遷移は利用側が管理 |
| control.css | packages/interface | Reader の .world-stage / .world-dialog 内の操作と .world-control。44px 以上の操作領域 |
| controls.css | packages/styles/src | 明示クラスを付けたフォーム・補助表示だけが対象。Reader の本番 CSS には未追加 |

## 操作部品の試作

[作例](examples/controls.html) は Reader に依存せず、キーボードでの移動、再生と一時停止の切り替え、前後移動と無効状態、フォームでの表示変更を試せます。配布物の controls-demo.html はそのままブラウザで開けます。

```js
import {control, setIcon} from './control.js'
const button = control('一時停止', 'pause', () => setIcon(button, '再生', 'play'))
document.querySelector('.world-stage').append(button)
```

- control.css を併用します。アイコン名は pause、play、history、reset、up、down、close のいずれか、文字ボタンは null を指定します。ラベルを必ず渡し、無効化にはネイティブの disabled を使います。
- control.css は Reader 互換のため .world-stage 内の全ボタンや .world-dialog 内のフォーカスにも適用されます。専用の領域に限定します。夜間配色は Reader が保持します。
- controls.css は別用途です。ボタンに .vv-button、主操作にはさらに .vv-primary を指定します。入力と選択は .vv-input と .vv-select、スキップリンクは .vv-skip、フォーカス枠は .vv-focus、読み上げ専用の補足は .vv-sr-only を使います。ページのリセット、文字組み、配色、ナビゲーションは含みません。
- [controls.json](controls.json) に出典コミットを固定します。CI は Design System の examples/common.css から [抽出処理](scripts/derive-controls.mjs) で再生成した宣言と、Reader の surface.js 6〜13行、world.css 5〜7行・13〜16行を照合します。Reader の既存 CSS と描画処理はそれぞれ v0.1.0 と v0.2.0 に固定したままです。

## 取得

```sh
gh release download v0.3.0 -R yamaguchiyoshito/vivia-ui -D vendor/vivia-ui/0.3.0
(cd vendor/vivia-ui/0.3.0 && sha256sum -c SHA256SUMS)
```

配布物は上の7ファイルと manifest.json、runtime.json、controls.json、controls-demo.html、SHA256SUMS です。利用側には事前に確認したバージョン、コミットとマニフェストのハッシュを固定します。実行時には GitHub を参照しません。

## 再現とテスト

Node.js 22 で動作します。単体テストと配布物の生成に外部パッケージは不要です。

```sh
npm test
node build-runtime.mjs --pack ./release-check
(cd release-check && sha256sum -c SHA256SUMS)
```

出力には未作成のディレクトリを指定します。CSS の入力は [Design System 0.26.0](https://github.com/yamaguchiyoshito/vivia-design-system/releases/tag/v0.26.0) の vds.css です。vendor の固定コピーから interface 名前空間だけを取り出します。旧版のコメントはバイト互換のため残し、現在の出典は manifest.json に記録します。

Chromium では作例と同梱デモをそれぞれ 390px と 1440px で検証します。

```sh
npm install --no-save --package-lock=false playwright@1.51.1
npx playwright install --with-deps chromium
node tests/controls.browser.mjs ./release-check/controls-demo.html
```

## 更新・復旧

1. 共有実装と単体テストを本リポジトリで変更します。環境の色・描画・シーンの一時停止判断は Reader が管理します。CSS の変更時は Design System の配布物と source.json の出典を更新します。
2. source.json の版を上げ、`node build.mjs --write` と `node build-runtime.mjs --write` を実行します。差分を確認し、上のテストを行います。
3. main 反映時に CI が固定した元の Reader と照合して配布します。P02B の基準は [847009d](https://github.com/yamaguchiyoshito/vivia-reader/tree/847009dacf6ce0f6b62d91cb88ee396e2aa33dd6) です。時計は当該版の ambient.js 85〜98行を照合します。挙動の変更には別途互換性契約の改訂が必要です。
4. 公開済みのタグは差し替えず、再実行時はダウンロードして全12ファイルを比較します。利用側の復旧は直前の検証済み版か同一バイトのローカル基準版を選びます。
