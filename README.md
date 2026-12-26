# vivia-ui

[Reader 互換 CSS v0.1.0](https://github.com/yamaguchiyoshito/vivia-ui/releases/tag/v0.1.0) · [配布ファイル](packages/tokens/) · [入力の固定情報](source.json)

P02A は Reader の44個の CSS 変数を独立配布します。ブラウザや Reader のビルドから外部へのリクエストは増えません。

## 利用方法

リリースの `interface.css`、`manifest.json`、`SHA256SUMS` を同じディレクトリに取得します。利用側は信頼した版・コミットと SHA-256 を事前に固定してください。

```sh
gh release download v0.1.0 -R yamaguchiyoshito/vivia-ui -D vendor/vivia-ui/0.1.0
(cd vendor/vivia-ui/0.1.0 && sha256sum -c SHA256SUMS)
```

Reader の公開パスは `./vds-interface.css?v=020` です。リリース URL への直リンクや最新バージョンの自動追従は行いません。

## 生成と検証

Node.js 22 を使用します。npm 依存はありません。

```sh
node build.mjs --check
node --test build.test.mjs
(cd packages/tokens && sha256sum -c SHA256SUMS)
```

[Design System v0.26.0](https://github.com/yamaguchiyoshito/vivia-design-system/releases/tag/v0.26.0) の vds.css が入力です。vendor 内のファイルは配布物の固定コピーです。色・書体などの規則は Design System で管理します。出力は interface 名前空間だけを抽出します。コメントは元の Reader との完全一致のため旧版表記を保持します。現在の出典は manifest.json で確認してください。

## 更新と復旧

1. 新しい Design System の配布 CSS と検証済みの SHA-256、コミットを取得し、vendor/vds.css と source.json を更新します。配布版番号も更新します。
2. `node build.mjs --write` を実行し、生成物・試験を確認します。旧 Reader の全バイト一致は必須です。表示変更は別の契約として扱います。
3. main への反映時に、CI が上流の配布物と Reader 固定版を照合し、GitHub Releases に3点を公開します。既存版と同名なら再配布せず全ファイルを比較します。失敗時は原因解消後に再実行します。
4. 不具合時は利用側で検証済みの前版に戻します。既存リリースとタグを差し替えず、修正版に新しい番号を付けます。
