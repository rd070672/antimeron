Welcome to antimeron !!

## 数式のビルド

VitePress の本番ビルドでは、同じ TeX 式の描画結果を再利用する。本文中の式と独立した式は区別する。開発サーバーでは再利用しない。

GitHub Actions は `.cache/mathjax.json` を次の実行に引き継ぐ。記事を編集すると、既存の式は再利用し、新しい式を描画する。描画エラーは保存しない。依存関係や描画設定を変えたときに古い結果を使わないよう、キャッシュのキーには `package-lock.json` と `.vitepress/math-cache.mjs` のハッシュを含めている。MathJax のオプションはこのモジュール内で設定する。

通常のローカルビルドではメモリ内だけで再利用する。比較する場合は `npm ci` の後、PowerShell で次を実行する。

```powershell
$env:MATH_CACHE = 'off'  # キャッシュなし。'disk' にするとビルド間でも再利用する
node --max-old-space-size=8192 ./node_modules/vitepress/bin/vitepress.js build
Remove-Item Env:MATH_CACHE
```

手元で `disk` を使った場合、依存関係や描画設定を変更したら `.cache/mathjax.json` を削除して再生成する。キャッシュは公開用の `.vitepress/dist` には含まれない。
