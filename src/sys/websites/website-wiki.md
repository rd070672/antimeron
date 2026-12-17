# VitePressを用いた研究室Wikiの整備

前任者から磁化測定のファイルを受け取ったとき、列名が `M` だけでは、磁気モーメントの値か、試料の体積で割った磁化の値かを判断できない。ここでは測定条件と列の意味を記した手順書を一つ作り、VitePressで目次と検索を付け、GitHub Pagesで公開して次の担当者が更新できるところまでを扱う。

## 参考ドキュメント {#参考ドキュメント}

1. VitePress [はじめに](https://vitepress.dev/ja/guide/getting-started)
2. VitePress [VitePressサイトをデプロイする](https://vitepress.dev/ja/guide/deploy)
3. GitHub Docs [GitHub Pagesでのカスタムワークフローの使用](https://docs.github.com/ja/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages)

## 1. 研究室Wikiに何を残すか {#_1-ねらいと全体像}

磁化曲線を初めて描く学生が知りたいのは、どの列を横軸と縦軸に使うか、単位は何か、どの条件で測定したかである。この情報が装置の取扱説明書、先輩の解析ノート、引き継ぎのメールに分かれていると、同じ形式のファイルを受け取るたびに調べ直すことになる。

そこで、次に同じデータを受け取った人が、検索から一つのページにたどり着き、グラフの軸を決められるようにする。本稿で作るのは、次の三つを備えた小さなWikiである。

| 読者がしたいこと | 用意するもの | 動作の確かめ方 |
| --- | --- | --- |
| 初めて測定データを開く | トップページの目次 | 測定名から手順書を開く |
| 列名の意味だけ知りたい | サイト内検索 | 英字の列名で手順書を探す |
| 説明とファイルを見比べたい | 練習用CSV | 見出し行の列名と説明表を照合する |

VitePressはMarkdownで書いた原稿を、ブラウザで読めるHTMLに変換する。ここでいうWikiは、複数人で原稿を編集し、項目を相互にリンクして使う技術文書集である。読者は公開ページを開き、執筆者はGitHubか手元のエディターで原稿を直す。編集履歴はGitに残る。

## 2. 公開先を決める {#_2-github-pages側で先に決めること}

### 2.1 サイトの種類とURL {#_2-1-サイトの種類-urlの形}

研究室の紹介ページをすでに運営しているなら、教材用に `lab-wiki` という別のリポジトリを用意すると、Wikiの作成中も既存のサイトを保てる。ここではGitHubの所有者名を `sample-lab` と仮定する。

| 公開する場所 | トップページのURLの例 | VitePressの `base` |
| --- | --- | --- |
| 研究室のプロジェクトサイト | `https://sample-lab.github.io/lab-wiki/` | `'/lab-wiki/'` |
| ユーザー・組織サイトの直下 | `https://sample-lab.github.io/` | `'/'` |
| 独自ドメインの直下 | `https://bussei.wiki/` | `'/'` |

`base` はホスト名の後ろでサイト全体に共通するパスである。以下は表の1行目を想定する。リポジトリ名を変えた場合は、第3節の設定と第5節の公開URLを読み替える。

<aside class="article-reference">

別記事

[研究室サイトをGitHub Pagesで立ち上げる](/sys/website)

GitHubのリポジトリと公開URLの違いを、HTMLを1枚だけ置く例で確かめられる。研究室の紹介ページを先に作る場合はこちらから始める。

</aside>

### 2.2 GitHub Pagesの公開元 {#_2-2-公開方式-github-pagesのsource}

GitHubの画面で `lab-wiki` リポジトリを作り、READMEを追加して `main` ブランチを用意する。ここではGitHub Freeの公開リポジトリを想定する。リポジトリの `Settings → Pages → Build and deployment` で `Source` に `GitHub Actions` を選ぶ。

第3節で作る `docs` は原稿の置き場所である。Pagesの公開元にブランチの `/docs` を選ぶと、この後に示すVitePressのビルド手順を指定したことにはならない。第5節のワークフローで、原稿を変換してから出力を渡す。

授業用の例題や公開を認められた手順だけを掲載する。リポジトリの可視性と公開サイトの閲覧範囲は別に確認する。非公開資料の扱いは第6節で取り上げる。

## 3. 手元でWikiを作る {#_3-vitepressの構成-wikiとして成立する単位}

### 3.1 ファイルの配置 {#_3-1-ディレクトリ構造-例}

以下は新しく作る `lab-wiki` の構成である。作成後に自動生成される `node_modules`、キャッシュ、公開用HTMLは省いた。

```text
lab-wiki/
├─ .github/
│  └─ workflows/
│     └─ pages.yml
├─ .gitignore
├─ package.json
├─ package-lock.json
└─ docs/
   ├─ .vitepress/
   │  └─ config.mts
   ├─ index.md
   ├─ measure/
   │  └─ magnetization.md
   └─ public/
      └─ examples/
         └─ magnetization.csv
```

日常的に編集するのは主に `docs` 以下のMarkdownである。`config.mts` にはサイト名や目次、`pages.yml` にはGitHubでサイトを作り直す手順を書く。

### 3.2 初期化

[Node.js](https://nodejs.org/ja) と [Git](https://git-scm.com/downloads) を用意する。ここではNode.js 24系と、Bussei.wikiで使っているVitePress 1.6.4を用いる。Node.jsに付属するnpmで必要なパッケージを管理する。

ターミナルを開き、リポジトリの `Code` から自分のHTTPSのURLをコピーして、以下の `git clone` のURLと置き換える。すでに手元に作業用コピーがある場合は、そのフォルダーに移動すればよい。

```sh
git clone https://github.com/sample-lab/lab-wiki.git
cd lab-wiki
node --version
npm --version
```

次の初期化は新しいリポジトリで一度だけ行う。今回は設定ファイルを手で作るため、対話式の初期化コマンドを併用する必要はない。

```sh
npm init -y
npm install --save-dev --save-exact vitepress@1.6.4
npm pkg set "scripts.docs:dev=vitepress dev docs"
npm pkg set "scripts.docs:build=vitepress build docs"
npm pkg set "scripts.docs:preview=vitepress preview docs"
```

末尾の `docs` は、VitePressが原稿と設定を探す起点である。`package.json` に三つの実行コマンドが登録され、`package-lock.json` に依存パッケージのバージョンが記録される。どちらもGitで共有する。

リポジトリ直下に `.gitignore` を作り、次の3行を入れる。既にある場合は追記する。

```text
node_modules/
docs/.vitepress/cache/
docs/.vitepress/dist/
```

この三つは手元の環境で作り直せる。次の担当者が既存のWikiを取得したときは、`package.json` がある場所で `npm ci` を実行すれば、共有されたロックファイルに沿って依存パッケージが入る。

### 3.3 トップページと手順書 {#_3-3-ページ単位設定}

まず `docs/index.md` を作成する。トップページに、測定を終えた学生が次に行う操作を書く。

```md
# 材料物性研究室の実験ノート

測定したファイルを開き、列名と単位を確認する。

## 測定データの読み方

- [磁化測定のCSVを読む](./measure/magnetization.md)
```

次に `docs/measure/magnetization.md` を作成する。冒頭の2本の `---` で囲んだ部分はフロントマターと呼ばれ、ページごとの説明や表示設定を記述する。ここでは説明文を指定し、ページの題名には最初の大見出しを使う。

```md
---
description: 磁化測定の練習用CSVの列名、単位、測定条件を確認する。
---

# 磁化測定のCSVを読む

[練習用CSVを開く](/examples/magnetization.csv)

## 測定条件

温度は300 K、磁場を増加させる過程の架空のデータである。

## 列名と単位

| 列名 | 意味 | 単位 |
| --- | --- | --- |
| field_T | 印加磁場に真空の透磁率を掛けた値 | T |
| moment_Am2 | 試料全体の磁気モーメント | A m² |

横軸に field_T、縦軸に moment_Am2 を取る。
```

`docs/public/examples/magnetization.csv` には、次の3点を保存する。表とCSVの両方で列の順序をそろえる。

```csv
field_T,moment_Am2
0.0,0.0000
0.1,0.0012
0.2,0.0018
```

例えば `field_T` が0.1 Tの行で読み取るのは、試料全体の磁気モーメント0.0012 A m²である。体積磁化を求めるには試料体積が要る。このCSVだけでは計算できないことも、引き継ぐべき情報の一つである。実際のファイルでは装置が出力する量と単位を確認し、換算の有無を明記する。

### 3.4 サイトの共通設定

`docs/.vitepress/config.mts` に次の内容を保存する。上部のメニュー、左側のサイドバー、サイト内検索を既定のテーマに設定する。

```ts
import { defineConfig } from 'vitepress'

export default defineConfig({
  lang: 'ja-JP',
  title: '材料物性研究室の実験ノート',
  base: '/lab-wiki/',
  themeConfig: {
    nav: [
      { text: 'ホーム', link: '/' },
      { text: '測定データ', link: '/measure/magnetization' }
    ],
    sidebar: [
      {
        text: '測定データの読み方',
        items: [
          { text: '磁化測定のCSVを読む', link: '/measure/magnetization' }
        ]
      }
    ],
    search: { provider: 'local' }
  }
})
```

`base` に `/lab-wiki/` を一度指定し、`nav` と `sidebar` の各リンクは `/measure/magnetization` と書く。両方にリポジトリ名を書くと、URLに `lab-wiki` が二度現れる原因になる。

### 3.5 ブラウザで確認する

`package.json` のあるフォルダーで次を実行し、端末に表示されたローカルURLを開く。

```sh
npm run docs:dev
```

トップページの「磁化測定のCSVを読む」を開き、表と練習用CSVの先頭行を照合する。次に、手順書の「測定条件」に磁場の向きなどを一行追記し、保存後に画面が更新されることを確認する。開発サーバーを止める操作は `Ctrl+C` である。

## 4. 学生が記事を追加する {#_4-「投稿しやすさ」を最大化する設計}

### 4.1 一つの作業を一つのページにする {#_4-1-投稿の単位を「1-markdown-1-ページ」に固定する}

磁化測定の例に、電気抵抗測定の例を追加してみる。新しい原稿を `docs/measure/resistance.md` とし、`docs/index.md` の目次に次の行を追加する。

```md
- [電気抵抗測定のCSVを読む](./measure/resistance.md)
```

原稿を作った段階でページのURLは決まる。読者が目次からそのページへ移動できるようにするには、リンクの追加も必要である。今回の例では、サイドバーの `items` にも `{ text: '電気抵抗測定のCSVを読む', link: '/measure/resistance' }` を加える。配列の項目の間はコンマで区切る。

### 4.2 ブラウザと手元での編集 {#_4-2-投稿経路を2本にする}

単位の誤記を一か所直す場合は、GitHubで該当するMarkdownを開き、鉛筆アイコンから編集できる。記事、画像、目次の三つを同時に変更する場合は、手元でリンクを確認し、一つの変更として記録する方が確認しやすい。

複数人で原稿を確認する場合は、作業用ブランチに変更を記録し、プルリクエストで確認を依頼する。第5節の例では `main` に取り込まれた段階で公開処理が始まる。確認中の原稿も公開リポジトリ上では閲覧できるため、未公開データは載せない。

### 4.3 目次の見出しを決める {#_4-3-ナビゲーションの設計}

「データ整理」という題名だけでは、手元のCSVが対象かどうかを一覧から判断しにくい。「磁化測定のCSVを読む」「電気抵抗測定のCSVを読む」のように、測定名と作業内容を並べると違いが分かる。手順書の中では「測定条件」「列名と単位」「換算方法」の順をそろえる。

### 4.4 検索を試す {#_4-4-検索を最初から有効化する}

第3節の `search: { provider: 'local' }` はVitePressのローカル検索を有効にする。ここでのローカルとは、検索用データを読み込んだブラウザ内で検索するという意味である。公開サイトの閲覧範囲を制限する機能ではない。

実際に検索欄へ `moment_Am2` と入力する。磁化測定のページが候補に現れ、選択すると列名の説明まで移れるかを確認する。CSVをダウンロードできるようにしただけでは、ファイル内部の列名は本文に現れない。元の列名を手順書の表にも書いた理由はここにある。

## 5. GitHub Pagesで公開する {#_5-github-pagesへのデプロイ-github-actions方式}

### 5.1 公開前に手元でビルドする {#_5-1-リポジトリ設定-pages}

次のコマンドを順に実行する。`build` は配信用のファイルを生成し、`preview` は生成されたファイルを手元のブラウザで確認するためのサーバーを起動する。

```sh
npm run docs:build
npm run docs:preview
```

`docs/.vitepress/dist/` を開き、`index.html`、`measure/magnetization.html`、`examples/magnetization.csv` の三つを探す。GitHub Pagesに渡すのはこのディレクトリの中身である。プレビューを確認したら `Ctrl+C` で終了する。

### 5.2 baseと公開URLの関係 {#_5-2-vitepressの-base-設定-重要}

例のリポジトリで実際に対応するファイルとURLのパスは次のようになる。VitePressの標準設定では記事のURLに `.html` が付く。

| 原稿・配布資料 | 公開URLのパス |
| --- | --- |
| `docs/index.md` | `/lab-wiki/` |
| `docs/measure/magnetization.md` | `/lab-wiki/measure/magnetization.html` |
| `docs/public/examples/magnetization.csv` | `/lab-wiki/examples/magnetization.csv` |

`docs` と `public` は原稿を管理するための名前なので、上記の公開URLには入らない。プロジェクトサイトから独自ドメインの直下へ移す場合は、`base` を `'/'` に変更し、再度ビルドする。トップページの文字は表示されるのにデザインが崩れるときは、CSSのURLに旧リポジトリ名が残っていないか調べる。

<aside class="article-reference">

別記事

[ウェブサイトのドメイン取得と設定方法](/sys/website-domain)

独自ドメインへ移すときの作業を、Bussei.wikiの例でたどる。ムームーDNSの入力欄、GitHub Pagesの設定、HTTPSでの表示確認を扱う。

</aside>

### 5.3 公開処理を書く

リポジトリ直下から見て `.github/workflows/pages.yml` となる位置に次のファイルを作る。GitHub Actionsに実行させる一連の処理をワークフローと呼ぶ。ここでは、原稿からHTMLを作る `build` と、完成したファイルを公開する `deploy` に分ける。

```yaml
name: Publish lab wiki

on:
  push:
    branches: [main]
  workflow_dispatch:

concurrency:
  group: pages
  cancel-in-progress: false

jobs:
  build:
    runs-on: ubuntu-latest
    permissions:
      contents: read
      pages: read
    steps:
      - uses: actions/checkout@v6
      - uses: actions/setup-node@v6
        with:
          node-version: 24
          cache: npm
      - uses: actions/configure-pages@v5
      - run: npm ci
      - run: npm run docs:build
      - uses: actions/upload-pages-artifact@v4
        with:
          path: docs/.vitepress/dist

  deploy:
    needs: build
    runs-on: ubuntu-latest
    permissions:
      pages: write
      id-token: write
    environment:
      name: github-pages
      url: ${{ steps.deployment.outputs.page_url }}
    steps:
      - id: deployment
        uses: actions/deploy-pages@v4
```

`needs: build` は、ビルドが成功してから公開処理に進む指定である。`path` は、手元で `index.html` が見つかったディレクトリに合わせる。すでに公開用のワークフローがあるサイトでは、同じブランチから二つの公開処理が動かないよう、既存の設定を確認してから編集する。

### 5.4 最初の版を送る

新規の練習用リポジトリで、公開してよい原稿だけが入っていることを確認してから、以下を実行する。ここでは `main` に直接変更を送れる場合を示す。

```sh
git status --short --branch
git add .gitignore package.json package-lock.json docs .github/workflows/pages.yml
git diff --cached --stat
```

変更一覧に `node_modules` や `docs/.vitepress/dist` が含まれていないことを確認する。次の `git push` でGitHub側の公開処理が始まる。

```sh
git commit -m "磁化測定の手順書と練習用CSVを追加"
git push origin main
```

リポジトリの `Actions` で `Publish lab wiki` を開く。`build` と `deploy` の両方が成功したら、`Settings → Pages` に表示されたURLを開く。目次をたどるだけでなく、手順書のURLを新しいタブに直接入力し、CSVも取得できることを確かめる。

## 6. 研究室サイトとWikiを使い分ける {#_6-研究室wikiとしてのページ設計}

### 6.1 トップページに何を書くか {#_6-1-トップページ-docs-index-md-の役割}

配属を検討する学生は、研究室で何を調べているかを知りたい。測定を終えた学生は、目の前のデータをどう読むかを知りたい。前者には研究テーマや代表論文を、後者には作業名とファイル形式を示すと、目的のページを選びやすい。

Wikiの項目が増えたら、`docs/index.md` の最初に「参加初日に読む」「測定結果を整理する」「計算結果を再現する」など、着手する作業ごとの入口を用意する。年度ごとに引き継ぐときは、新しく参加した学生に列名だけを渡し、どのページにたどり着くかを見てもらう。

### 6.2 公開できる情報を分ける {#_6-2-研究業績の扱い-wikiと研究室サイトの分離}

| 情報 | 掲載先の例 | 掲載前の確認 |
| --- | --- | --- |
| 研究の目的、代表論文、見学案内 | 研究室の公式サイト | 担当者と連絡先が現状に合っているか |
| 単位の説明、架空の練習用データ、公開教材 | 公開Wiki | 再配布できる資料だけで手順を再現できるか |
| 共同研究の生データ、未発表の測定結果 | 閲覧者を限定した学内の保管場所 | 共同研究の取り決めと閲覧権限を確認したか |

目次から外したMarkdownも、ビルド対象であればページが生成される。`public` の資料はファイルのまま出力先に置かれる。公開できない資料は公開用の原稿や配布資料のフォルダーに入れず、リポジトリ自体にも登録しない。

## 7. Bussei.wikiでの運用例 {#_7-テンプレとカスタマイズ}

### 7.1 目次とサイドバーを一緒に更新する {#_7-1-変更効果が大きい項目}

第3節の例では、トップページとサイドバーに同じ題名を二度書いた。記事の題名を変更するとき、片方だけ直すと検索結果と目次で名前が違ってしまう。Bussei.wikiでは記事が増えたため、[トップページの分野別目次](https://github.com/rd070672/bussei-wiki/blob/main/src/index.md)をもとに[サイドバーを組み立てる処理](https://github.com/rd070672/bussei-wiki/blob/main/.vitepress/theme/catalog.mjs)を用意している。

| 比較する場所 | 本稿の例 | Bussei.wiki |
| --- | --- | --- |
| 原稿の起点 | `docs/` | `src/` |
| 設定ファイル | `docs/.vitepress/config.mts` | `.vitepress/config.mts` |
| トップページ | `docs/index.md` | `src/index.md` |
| サイドバー | 設定に項目を列挙 | 分野別目次を読み取って生成 |
| 公開用ファイル | `docs/.vitepress/dist/` | `.vitepress/dist/` |

例えば、この記事の原稿は `src/sys/websites/website-wiki.md` である。公開時には小分類の `websites` をURLから外し、`/sys/website-wiki` で読めるようにしている。これは当サイトの設定によるものである。第3節の構成に同じフォルダーを作っても、途中の階層が自動で省かれることはない。

### 7.2 画像やPDFを配布する {#_7-2-画像・pdfの置き方}

本文の図と一緒に原稿を移動する場合は、記事の隣に `images` フォルダーを作り、`![測定結果](./images/curve.png)` のように原稿からの相対パスを書く。一方、複数の手順書から同じCSVやPDFを参照する場合は、`docs/public` にまとめて置くと、配布先を一定に保ちやすい。

例えば `docs/public/handouts/intro.pdf` を配るとき、Markdownには `[実験ガイダンス資料](/handouts/intro.pdf)` と書く。練習用CSVと同様に、リンクに `public` は含めない。配布後も古い版を参照する必要があれば、年度や改訂日をファイル名に付ける。

## 8. 更新が反映されないとき {#_8-留意点}

どの段階まで進んだかを判断するには、同じ原稿を開発画面、ビルド後のプレビュー、公開サイトの順で比較する。

| 現象 | 最初に調べるもの |
| --- | --- |
| `npm run docs:dev` が見つからない | 実行中のフォルダーと `package.json` の `scripts` |
| 手順書は開けるが目次に出ない | `docs/index.md` のリンクと `sidebar` の `items` |
| 手元では読めるがGitHubでビルドに失敗する | `Actions` の失敗した工程、ファイル名の大文字と小文字、`package-lock.json` の有無 |
| 公開ページの文字だけ見えて装飾がない | 公開URLのパスと `base` が一致するか |
| CSVのリンクから404が返る | `docs/.vitepress/dist/examples/` に同じ名前のファイルがあるか |
| 公開したはずの変更が古いままである | `main` に入ったコミットと、直近で公開に成功したコミットが同じか |

## まとめと展望

この例では、磁化測定のファイルを受け取った学生が、列名から手順書を探し、単位を確認して、練習用データを開けるところまでを一つの作業とした。次の担当者が手順を補足し、変更後のページを自分で確かめられれば、年度をまたいで資料を育てられる。記事数が増えてから、目次の共通化やリンクの自動検査を加えるとよい。

## その他参考文献 {#参考文献}

- VitePress [ルーティング](https://vitepress.dev/ja/guide/routing)、[サイト設定](https://vitepress.dev/ja/reference/site-config)
- VitePress [サイドバー](https://vitepress.dev/ja/reference/default-theme-sidebar)、[検索](https://vitepress.dev/ja/reference/default-theme-search)
- VitePress [アセットの取り扱い](https://vitepress.dev/ja/guide/asset-handling)
- npm Docs [npm ci](https://docs.npmjs.com/cli/v10/commands/npm-ci/)、[npm pkg](https://docs.npmjs.com/cli/v10/commands/npm-pkg/)
- GitHub Docs [GitHub Pagesサイトの公開元の設定](https://docs.github.com/ja/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)
