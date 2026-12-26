# vivia-ui

[リリース v0.2.0](https://github.com/yamaguchiyoshito/vivia-ui/releases/tag/v0.2.0) · [CSS の入力](source.json) · [JavaScript の配布仕様](runtime.json)

vivia. の UI 部品をブラウザ標準の形式で配布します。配布先のアプリケーションは必要なファイルだけを版と SHA-256 で固定し、ローカルに同梱します。

| 資産 | 開発元 | Reader での利用 |
| --- | --- | --- |
| interface.css | packages/tokens | 44 個の CSS 変数。Reader は従来の v0.1.0 を維持 |
| ambient-clock.js | packages/motion | 可視時間の時計。ambient.js の時計部分のみ |
| frames.js | packages/motion | 描画待ちの共有キュー。frame-scheduler.js の単一 URL を維持 |
| fullscreen.js | packages/primitives | ネイティブ全画面と代替ダイアログ、解除時の復元 |

## 取得

```sh
gh release download v0.2.0 -R yamaguchiyoshito/vivia-ui -D vendor/vivia-ui/0.2.0
(cd vendor/vivia-ui/0.2.0 && sha256sum -c SHA256SUMS)
```

配布物は上の4ファイルと manifest.json（CSS）、runtime.json（JS）、SHA256SUMS です。利用側には事前に確認したバージョン、コミットとマニフェストのハッシュを固定します。実行時には GitHub を参照しません。

## 再現とテスト

Node.js 22 で動作します。依存パッケージのインストールは不要です。

```sh
npm test
node build-runtime.mjs --pack ./release-check
(cd release-check && sha256sum -c SHA256SUMS)
```

出力には未作成のディレクトリを指定します。CSS の入力は [Design System 0.26.0](https://github.com/yamaguchiyoshito/vivia-design-system/releases/tag/v0.26.0) の vds.css です。vendor の固定コピーから interface 名前空間だけを取り出します。旧版のコメントはバイト互換のため残し、現在の出典は manifest.json に記録します。

## 更新・復旧

1. 共有実装と単体テストを本リポジトリで変更します。環境の色・描画・シーンの一時停止判断は Reader が管理します。CSS の変更時は Design System の配布物と source.json の出典を更新します。
2. source.json の版を上げ、`node build.mjs --write` と `node build-runtime.mjs --write` を実行します。差分を確認し、上のテストを行います。
3. main 反映時に CI が固定した元の Reader と照合して配布します。P02B の基準は [847009d](https://github.com/yamaguchiyoshito/vivia-reader/tree/847009dacf6ce0f6b62d91cb88ee396e2aa33dd6) です。時計は当該版の ambient.js 85〜98行を照合します。挙動の変更には別途互換性契約の改訂が必要です。
4. 公開済みのタグは差し替えず、再実行時はダウンロードして全7ファイルを比較します。利用側の復旧は直前の検証済み版か同一バイトのローカル基準版を選びます。
