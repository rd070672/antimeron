# Github pagesでの有料広告の設定の仕方

Bussei.wikiでは、Google AdSenseのコードを全ページの共通設定に置き、Amazonアソシエイトの書籍リンクを教科書の紹介記事に限って掲載した。設定時に判断に迷ったのは、管理画面で登録が済んだあと、何をすれば読者の画面に広告が現れるのかという点である。

## 参考ドキュメント

1. GitHub Docs [GitHub Pagesの制限](https://docs.github.com/ja/pages/getting-started-with-github-pages/github-pages-limits)
2. Google AdSense ヘルプ [AdSense サイトリストに新しいサイトを追加する](https://support.google.com/adsense/answer/12169212?hl=ja)
3. Amazon.co.jp [アソシエイト・プログラム運営規約](https://affiliate.amazon.co.jp/help/operating/agreement)

## 1. 記事のどこに広告を置くか

固体物理学の教科書を探している読者にとって、上巻と下巻のどちらを選ぶかは重要である。一方、逆格子の式を追っている最中に書籍が挿入されると、式とその説明が別々の画面に分かれてしまう。そこで最初の掲載先には[キッテル『固体物理学入門』の紹介記事](/other/kittel-solid-state)を選び、本文と参考文献を読み終えた位置に上下巻を並べた。

ここで扱うのは、自分のサイトに広告を掲載し、条件を満たしたときに収入を得る側の設定である。検索結果に自分のサイトの広告を出すための出稿費は取り扱わない。

| 比較する点 | Google AdSense | Amazonアソシエイト |
| --- | --- | --- |
| 今回設定した単位 | サイト全体 | 教科書を紹介する記事ごと |
| 掲載内容の決め方 | 自動広告ではGoogleが配置候補や配信内容を決める | 運営者が書籍、版、巻、掲載位置を選ぶ |
| GitHubに保存したもの | 共通の読み込みコードと `ads.txt` | 書籍の情報とリンクを組み立てる部品 |
| 読者の画面で確認できるもの | コードがあっても広告が表示されない場合がある | 公開した記事の末尾に書籍欄が現れる |
| 管理画面で別途確認するもの | サイトの審査状況と広告の設定 | 申請の審査状況と適格販売の実績 |

GitHubは[利用規定の第10項](https://docs.github.com/ja/site-policy/acceptable-use-policies/github-acceptable-use-policies#10-advertising-on-github)で、Pagesを含むコンテンツの主目的を広告や宣伝にすることを認めていない。GitHub Pagesにはオンラインビジネスや電子商取引サイトなどのホスティングにも制限がある。サイトの目的と運営主体を確認した上で、大学や研究室の公式サイトでは所属先の方針や広告収入の扱いも事前に確認する。

<aside class="article-reference">

別記事

[研究室サイトをGitHub Pagesで立ち上げる](/sys/website)

GitHub Pagesで初めてサイトを公開する場合は、先に公開元を設定してURLを確認する。第2節にそのまま試せるHTMLの例がある。

</aside>

## 2. AdSenseにサイトを追加する

[Google AdSense](https://adsense.google.com/) にログインし、サイトの一覧から新しいサイトを追加する。今回入力したのは `bussei.wiki` である。GitHubのリポジトリのURLや、特定の記事のURLを入力する欄ではない。独自ドメインで公開する手順は、別記事「[ウェブサイトのドメイン取得と設定方法](/sys/website-domain)」にまとめた。

登録時に表示された所有権の確認方法は次の三つであった。三つとも同じ場所に貼り付けると考えると、`ads.txt` の扱いで迷う。

| 確認方法 | 公開する場所 | 役割 |
| --- | --- | --- |
| AdSenseコード スニペット | HTMLの `<head>` 内 | 所有権の確認と広告用スクリプトの読み込み |
| `ads.txt` スニペット | ドメイン直下の `/ads.txt` | 広告枠の販売を認めた事業者とアカウントを示す |
| メタタグ | HTMLの `<head>` 内 | サイトの所有権を確認する |

確認方法として一つを選ぶ。今回は広告配信にも使うコードを選び、販売者情報の公開のために `ads.txt` も用意した。メタタグだけで確認した場合、自動広告を利用する段階で別途AdSenseコードが必要になる。

## 3. 全ページに一度だけ入れる

このサイトでは、VitePressがMarkdownから各ページのHTMLを生成する。生成されたHTMLを一つずつ修正しても、次に記事を更新するとビルドで作り直される。原稿を増やしたときにも同じ設定が引き継がれるよう、`.vitepress/config.mts` の [head 設定](https://vitepress.dev/reference/site-config#head)に次の要素を加えた。

```ts
head: [
  ['script', {
    async: '',
    src: 'https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-XXXXXXXXXXXXXXXX',
    crossorigin: 'anonymous'
  }],
  // 既存のアクセス解析やアイコンの設定も残す
],
```

`ca-pub-XXXXXXXXXXXXXXXX` は各自の管理画面で発行された値に置き換える。既に `head` がある場合は、その配列内に `['script', ...]` を一つ追加する。Bussei.wikiでは[アクセス解析](/sys/access-analysis)に使うGoogleタグマネージャーのコードを残し、その前にAdSenseの項目を置いた。

## 4. ads.txtとrobots.txtを公開する

Bussei.wikiの設定は `srcDir: 'src'` である。VitePressは[公開用ディレクトリ](https://vitepress.dev/guide/asset-handling#the-public-directory)のファイルを出力先にそのままコピーする。そこで `src/public/ads.txt` を作り、AdSenseが示す一行を保存した。

```text
google.com, pub-XXXXXXXXXXXXXXXX, DIRECT, f08c47fec0942fa0
```

コード内の `ca-pub-` と、このファイルの `pub-` では接頭辞が異なる。数字の部分が自分のアカウントと一致するかを確認する。別の広告事業者の行が既にある場合は、必要な行を残して追記する。

| リポジトリ内の場所 | 公開先 | 開いたときに読む箇所 |
| --- | --- | --- |
| `src/public/ads.txt` | [ads.txt](https://bussei.wiki/ads.txt) | Googleの販売者情報の行 |
| `src/public/robots.txt` | [robots.txt](https://bussei.wiki/robots.txt) | クロールの指定とサイトマップのURL |
| ビルド時に自動生成 | [sitemap.xml](https://bussei.wiki/sitemap.xml) | 公開記事のURL |

`robots.txt` には次の内容を入れた。検索ロボットに閲覧を許可する範囲を示し、サイトマップの場所を知らせる。これを置いてもAdSenseの審査や検索結果への掲載が自動的に完了するわけではない。

```text
User-agent: *
Allow: /

Sitemap: https://bussei.wiki/sitemap.xml
```

### GitHubで更新を反映する

まず手元で `npm run docs:build` を実行すると、`.vitepress/dist/` に `index.html`、`ads.txt`、`robots.txt` が並ぶ。このサイトでは設定ファイルと公開用のテキストファイルをコミットし、GitHubの `main` ブランチに送信すると、GitHub Actionsがビルドして同じ構成を公開する。

<aside class="article-reference">

別記事

[VitePressを用いた研究室Wikiの整備](/sys/website-wiki)

Markdownから公開用のHTMLを生成する仕組みと、GitHub Actionsで公開するときの設定を第3節と第5節で説明している。

</aside>

更新後は公開したトップページと記事をそれぞれ新しいタブで開き、ページのソースを表示して `adsbygoogle.js?client=` を検索する。確認対象は `<head>` 内の `script` 要素である。この記事のように本文にコード例を載せたページでは、単純な文字列検索だけでは掲載例まで数えてしまう。

## 5. 審査と自動広告を区別する

GitHub Actionsが更新を公開したら、AdSenseでコードの配置を確認し、アカウントに必要な手続きを済ませて審査をリクエストする。今回は所有権の確認から審査に進んだ。一方、同じ時期に広告の一覧を見ると、自動最適化はオン、自動広告はオフと表示されていた。オンという文字だけを見て、既に自動広告が有効だと判断しやすい画面である。

自動広告を使う場合の操作は次のとおりである。

1. AdSenseで「広告」から「サイトごと」を開き、対象ドメインの行の鉛筆アイコンを選ぶ。
2. 広告設定で「自動広告」をオンにする。
3. プレビューでトップページと長い記事を開き、数式と図の説明、目次と本文の間にどれだけ空きができるかを確認する。必要に応じて広告形式や除外する場所を調整する。
4. 「サイトに適用」から反映方法を選び、保存する。一覧に戻り、対象ドメインの「自動広告」列を読む。

[サイトの審査状況](https://support.google.com/adsense/answer/12170222?hl=ja)と[自動広告の設定](https://support.google.com/adsense/answer/9261307?hl=ja)は別々に確認する。手動の広告ユニットを使う場合には、広告ユニットごとに発行されたコードを希望する位置に置く。自動広告をオフにしたという情報だけでは、手動広告まで含めた表示の有無は決まらない。

## 6. Amazonにサイトと紹介内容を登録する

[Amazonアソシエイト・セントラル](https://affiliate.amazon.co.jp/)で、紹介リンクを置くサイトのURLと内容を登録する。Bussei.wikiのように自分で解説記事を執筆して教科書を紹介するサイトなら、サイトの種類はコンテンツメディア、パブリッシャー、ブロガーに該当する選択肢が近い。紹介内容は、例えば次のように具体化できる。

> 材料科学と物性物理を学ぶ学生向けに、基礎理論、実験、計算手法を解説する。各記事で取り上げた教科書や関連する専門書を紹介する。

アカウントの管理画面では、登録サイトの一覧、支払先、税務情報、トラッキングIDを確認する。複数のドメインに掲載するときは、掲載先ごとにサイト一覧を確認する。税務情報は本人の登録状況に基づき、支払先や申告内容は公開リポジトリに保存しない。

Amazonの[申請審査の案内](https://affiliate.amazon.co.jp/help/node/topic/G8TW5AE9XL2VX9VM)では、申請から180日以内に3回以上の適格販売が必要であり、自分で注文した分は審査対象から除かれる。リンクを掲載できた時点と審査が完了した時点は異なる。

## 7. 一冊のリンクを作る

アソシエイト・ツールバーをオンにしても、Bussei.wikiには何も追加されない。ツールバーが現れる場所は、運営者がログインしているAmazonの商品ページである。そこで選んだ本へのリンクを作成し、自分の原稿かテンプレートに組み込んで初めて読者に届く。

1. Amazon.co.jpで紹介する書籍を開き、著者、版、上巻・下巻、紙版・電子版を確認する。
2. [アソシエイト・ツールバー](https://affiliate.amazon.co.jp/help/node/topic/GJMMT7G4C8K4Y3AY)のリンク生成を開き、使用するトラッキングIDを選ぶ。
3. 生成したリンクをコピーする。短縮前のURLを使うと、リンク先の商品と紹介元を原稿上で照合しやすい。
4. 記事に広告であることを表示し、リンクを配置する。

このサイトでは複数の書籍を同じ書式で表示するため、Amazonが示す[テキストリンクの形式](https://affiliate.amazon.co.jp/help/node/topic/GP38PJ6EUR6PFBEC)を共通部品で使った。この方法ならツールバーをオフにしても、掲載済みのリンクはそのまま使える。ASINはAmazonの商品識別子であり、`tag` が紹介元を示す。リンクの構造をキッテル上巻で示す。

```text
https://www.amazon.co.jp/dp/4621076531/ref=nosim?tag=YOUR-TRACKING-ID
```

末尾には自分のトラッキングIDを指定する。今回のサイトで使用した値は `bussei-22` である。上巻から下巻への変更では商品識別子を変え、同じサイトからの紹介であればトラッキングIDを共通にできる。

## 8. 一記事で試してから広げる

最初のキッテルの記事では、上巻と下巻をそれぞれ一行にまとめ、小さな書影、書名と版、著者・出版社、Amazonへのリンクを並べた。どの章で何を扱うかは本文で説明できるため、書籍欄では巻を見分ける情報に絞った。

記事の先頭には次のように書誌情報を置く。既にページ設定がある場合は、先頭の `---` で囲まれた部分に `relatedBooks` を追加する。

```yaml
---
relatedBooks:
  - asin: '4621076531'
    title: キッテル 固体物理学入門
    edition: 第8版（上）
    credit: Charles Kittel 著　丸善出版
  - asin: '462107654X'
    title: キッテル 固体物理学入門
    edition: 第8版（下）
    credit: Charles Kittel 著　丸善出版
---
```

`relatedBooks` はこのサイトで決めた項目名である。標準のVitePressに上の設定だけを加えても表示されない。`.vitepress/theme/index.ts` で `doc-footer-before` に登録した [RelatedBooks.vue](https://github.com/rd070672/bussei-wiki/blob/main/.vitepress/theme/components/RelatedBooks.vue) が各記事の設定を読み、一冊ずつリンクを作る。書誌情報がない記事には空の枠も作らない。共通部品を使わず一冊だけ紹介するなら、ツールバーで取得したリンクをMarkdownの通常のリンクとして掲載する方法もある。

書影を使うときは、画像の提供元、転載条件、加工や再配信の可否を確認する。掲載できる画像を用意した場合に限り、例えば `cover: /images/books/9784621076538.jpg` を上巻の項目に追加する。書影を省いても書名から移動できるようにした。リンクには [Googleが広告リンク向けに案内する属性](https://developers.google.com/search/docs/crawling-indexing/qualify-outbound-links?hl=ja)を含む `rel="sponsored noopener"` を付け、読者には欄の見出しに「広告」と表示した。

## 9. 公開後に照合した結果

2026年12月17日に公開ページから取得したHTMLを調べた。AdSenseはページの `head` にある読込用スクリプトの数、Amazonは対象のトラッキングIDを持つ商品リンクの数である。

| 確認したページ | AdSenseコード | Amazonの書籍リンク |
| --- | ---: | ---: |
| [トップページ](/) | 1件 | 0件 |
| [キッテル『固体物理学入門』](/other/kittel-solid-state) | 1件 | 2件 |
| [Bishop『パターン認識と機械学習』](/other/bishop-prml) | 1件 | 2件 |
| [Bishop『深層学習 基礎と概念』](/other/bishop-deep-learning) | 1件 | 2件 |

この比較で、全ページ共通の設定と記事別の設定が意図どおり分かれているかを検査できる。実際に配信された広告数、審査の合否、売上はこの表からは判断できない。自分で広告をクリックして試すことは避け、[無効なトラフィックに関する注意](https://support.google.com/adsense/answer/1112983?hl=ja)に従う。

## 10. 読者に伝えること

Bussei.wikiでは[プライバシーポリシー](/privacy)に広告配信、Cookie、紹介料の扱いを記載した。読者がリンクを選ぶ時点で広告と分かる表示と、サイトの運営者がプログラムに参加していることの明示は、それぞれ目的が異なる。Amazonは参加の事実を目立つように示すことを求めている。ポリシーへのリンクを置いただけでこの条件を満たすとは限らない。掲載位置を含めて運営規約と照合する必要がある。

## まとめと展望

共通コードはトップページと記事の両方で一度ずつ読み込まれ、書籍欄は選んだ記事にだけ現れる。この違いを利用すると、設定を変えたときにどのページを見ればよいかが決まる。今後は長い数式の途中や図とキャプションの間に広告が入らないかを、特にスマートフォンの表示で確かめたい。

## その他参考文献

- Google AdSense ヘルプ [ads.txt に関するガイド](https://support.google.com/adsense/answer/12171612?hl=ja)
- Google AdSense ヘルプ [プライバシーポリシーの必須コンテンツ](https://support.google.com/adsense/answer/1348695?hl=ja)
- VitePress [Layout Slots](https://vitepress.dev/guide/extending-default-theme#layout-slots)
