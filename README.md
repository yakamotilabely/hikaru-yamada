# Hikaru Yamada — Website + Website Manager

公式サイト（公開用）と編集画面（管理用）のセットです。背景は白、テキスト主体のシンプルなデザインです。

## 内容

- `index.html` — Biography / Contact、プロフィール写真、写真クレジット
- `discography.html` — 作品とジャケット（分類フィルター）
- `projects.html` — プロジェクト一覧
- `live.html` — ライブ一覧
- `admin/index.html` — データ更新画面
- `data.json` — すべてのテキスト・ディスコグラフィー等のデータ
- `assets/portrait.jpg` — 提供されたプロフィール写真
- `assets/cover-placeholder.svg` — ジャケット未登録用の仮画像

初期情報は確認できた部分のみ。メールアドレス、Bandcamp等のURL、未提供ジャケットは空欄またはプレースホルダーです。

## 公開方法（無料 GitHub Pages）

1. https://github.com で無料アカウント作成。
2. Public リポジトリを作成。例: `ユーザー名.github.io` とすると公開URLも `https://ユーザー名.github.io/` になります。別名のリポジトリなら `https://ユーザー名.github.io/リポジトリ名/` です。
3. このフォルダ**内のファイルとフォルダ**をリポジトリのルートにアップロード（親フォルダ自体を入れない）。`.nojekyll` は隠しファイルなのでアップロード時に確認してください（なくても今回の構成は通常公開できます）。
4. GitHubの **Settings → Pages → Build and deployment → Deploy from a branch → main → /(root) → Save** で公開します。
5. 公開URLを開いて表示を確認。

## 更新方法

公開サイトの `https://公開URL/admin/` にアクセスします。

1. Discography / Live / Projects / Biographyを編集し、「適用」を押します。
2. 「保存・公開」タブへ移動。
3. GitHubのユーザー名・リポジトリ名・ブランチ名・Fine-grained Personal Access Tokenを入力。
4. 「GitHubに保存して公開」を押すと、未登録画像を先にアップロードしてから `data.json` を更新します。
5. GitHub Pagesの更新処理が完了したら公式サイトへ反映されます。

**トークン作成** GitHub Settings → Developer settings → Personal access tokens → Fine-grained tokens → Generate new token。対象リポジトリをこのサイトの1つだけに限定し、Repository permissions の **Contents: Read and write** を選択。トークンは誰にも共有せず、チャットにも送らないでください。管理画面はブラウザメモリ内でのみトークンを使用し、localStorageやリポジトリへ保存しません。公開サイトの管理画面を見られても、トークンなしには更新できません。共有端末では使用しないでください。

**GitHubをまだ接続しない場合**：「JSONをダウンロード」で `data.json` を保存し、GitHubのリポジトリにある同名ファイルと交換できます。画像を追加した場合は「未公開画像を書き出す」で画像も別途保存し、`assets/` ディレクトリにアップロードしてください。JSON単体には画像の実体は含まれません。画像ファイルが複数ある場合、ブラウザによっては複数ダウンロードの許可が必要です。

**注意** 更新画面から GitHubへ「公開」を押すと即時にコミットされるため、公開内容を事前に確認してください。GitHubの設定やAPIトークンがなければ直接更新はできません。公開サイトを編集可能にするため、管理者しか知りえないパスワードをソースコードへ埋め込むような方式は採用していません。

## ローカルでの確認

このサイトは `data.json` を JavaScript で読み込むため、`file://` でHTMLをダブルクリックするだけでは表示できないブラウザがあります。以下のいずれかで確認できます。

```bash
cd hikaru-yamada-official
python3 -m http.server 8000
```

ブラウザで `http://localhost:8000/` と `http://localhost:8000/admin/` を開きます。

## 写真

提供された写真を加工せず掲載。キャプションは `Photo © 齊藤聡` と表示します。画像ファイルに直接クレジットを焼き込まず、HTMLのキャプションで表示する仕様です。

## 技術

サーバー処理なし。HTML/CSS/JavaScriptだけで動きます。GitHub API（Contentsエンドポイント）を使った画像/JSON更新機能は、GitHubで適切な権限のトークンを用意した場合に動作する設計です。実アカウントでの公開テストは行っていません。

## ジャケット統合（2026-11-17）

- アップロードされた `Hikaru_Yamada_Discography_Covers_Integrated(1).zip` を統合しました。
- **95件の作品情報**、**47枚の画像**を取り込み、**48件はジャケット未登録**のため仮画像を表示します。
- 画像は `assets/covers/` に保存。外部画像への直リンクやDiscogs APIキーは不要です。
- 出典データは `Cover_Status.csv`、未収集画像は `Missing_Covers.csv` に保存しました。
- 元の `own` と `collab` をそれぞれ「Leader / Group」「Appearances」に便宜上分類しています。`collab` には様々な参加形態が含まれる可能性があり、厳密な役割の確定ではありません。管理画面から修正できます。
- 以前から登録されていた *Blank In Our Spirits* のレーベル、フォーマット、説明は維持しました。
- 作品タイトルとカバーの対応関係は元の画像収集データから継承しています。元パッケージにも人手による照合が必要と記載されています。誤った画像を除外済みの2作品（`Y`、`tiny pop – tiny side of life`）には仮画像を表示します。
- 新しいジャケットを管理画面からアップロードすると、既存の作品画像を差し替えられます。

## Version 3 — 追加機能

- Discography / Live / Projectsの編集欄は一覧より上に出ます。編集をクリックするとフォームへ自動スクロールします。
- Media / Press：インタビュー、ラジオ出演、寄稿、記事掲載に利用。
- News：短いお知らせ。Blog：長い文章。いずれも日英テキスト、日付、URLを管理画面で登録できます。
- Biographyの下部に控えめなOther professional credits欄を追加。VGMdbの外部リンクは掲載済みですが、個々の作品・担当内容は未確認のため追加していません。
- GitHub Pagesへ更新する際はZIP解凍後のファイルをまとめてアップロードします。既存の95作品・47枚のカバー画像は保持しています。

注意：管理画面からGitHubへ直接保存する場合、公開サイト上でアクセストークンを入力する方式です。共有PCでは利用せず、対象リポジトリだけに制限した短期有効なトークンを使ってください。


## v4: 写真・MP3・MP4と Past Live

- `past-live.html` を追加しました。管理画面の `Past Live` タブに過去公演を追加します。既存の Live データは自動で移動しません。
- `Biography / Contact`, `Discography`, `Projects`, `Live`, `Past Live`, `Media`, `News`, `Blog` の各編集画面で画像 / MP3 / MP4 / YouTube を追加できます。各項目ごとに複数登録できます。
- 一般公開ページでは音声・動画の `preload=none` を使用し、訪問時の一括ダウンロードを抑えます。
- JPEG/PNG/WebP画像は4MB以下、MP3/MP4は24MB以下（1ファイル）。大きい動画はYouTubeにアップロードし、URLを登録してください。
- 管理画面でファイル追加 → 各項目の「適用」 → 「保存・公開」 → GitHubのトークンを使って公開、の順で反映します。JSONのみの保存は音声・動画の実ファイルを保存しない点にご注意ください。
- 既存の95作品、47枚のジャケット、プロフィール写真と写真クレジットは保持します。
- GitHub Pagesは動画配信専用のホスティングサービスではなく、リポジトリサイズ・転送量の推奨制限があります。多数の動画には外部ホストを推奨します。
