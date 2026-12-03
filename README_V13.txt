Hikaru Yamada Website Ver.13 — Blog YouTube 修正版
=================================================

【変更内容】
1. ブログ記事の「記事・外部リンク」にYouTube URLが設定されている場合、
   Details（詳細）リンクを残したまま、ブログ本文に動画を自動埋め込みします。
2. 「＋ URLを追加」で登録したYouTubeも従来どおり掲載します。
3. 記事リンクと添付に同じYouTube動画がある場合は1つだけ表示します。
4. youtu.be / youtube.com/watch / shorts / live / embed / music.youtube.comに対応。
5. 管理画面では「＋ URLを追加」を押し忘れて「適用」を押しても、
   その時点で入力中の有効なURLを添付リストへ自動登録します。
6. ブログの年月別表示、新しい順、既存のリンク・写真・音源は維持します。

【GitHubへの更新方法】
1. このZIPを解凍します。
2. https://github.com/yakamotilabely/hikaru-yamada/upload/main を開きます。
3. 解凍後のファイルと admin フォルダを、構造を保ってアップロードします。
   上書き対象: blog.html、blog-search.js、admin/index.html、admin/manager.js
4. Commit changes をクリックします。
5. 公開が反映されたらブログページを再読み込みします。

【重要】
- data.json、assets、site.js、Live / Past Live などは含めていません。
- 追加済みの記事・ジャケット・音源・共演者データは上書きしません。
- Website Managerでの内容変更は「適用」→「保存・公開」が必要です。
- このパッチをアップするだけで、すでに記事URL欄に登録されている
  YouTube動画はデータの再保存なしにブログに表示される仕様です。
- 動画側が埋め込みを禁止している場合、YouTubeの制限により再生不可です。

【テスト】
- JavaScript構文確認済み
- ブラウザDOMテスト済み（URLからの埋め込み、重複防止、月切替、管理画面での保存）
- GitHub Pages本番へのアップロードや本番表示は未実施
