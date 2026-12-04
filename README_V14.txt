Hikaru Yamada Official Website — Ver.14 safe patch

修正点
- Newsの外部URLをDetailsとして表示（URLがない記事では非表示）。YouTubeのメインURLは自動埋め込み
- Projects/Live/Past Live/Discography/Biographyの「URLを追加」欄：＋ボタンを押し忘れても「適用」で登録
- Media/News/Blogも含む共通のURL種類：自動判定 / 外部リンク / 画像 / MP3 / MP4 / YouTube
- 普通のウェブサイトURLは「外部リンク」としてクリック可能なDetailsリンクを作成
- YouTube Shorts / Liveなどの埋め込み対応を共通化
- 新しく登録する画像・音声・動画のファイル名を公開キャプションに自動入力しない
- 音源/画像の読み込み中に適用を押しても、読み込み完了まで待つ
- Live / Past Liveの編集時に共演者名(performers)を保持（従来の編集画面による消失も予防）
- Blogの年月表示・Past Liveの年別折り畳み・既存Detailsリンク・検索・プロフィール等を維持

必須の上書き対象：すべてのHTML（キャッシュ更新用）、site.js、blog-search.js、admin/index.html、admin/manager.js。

今回のZIPには data.json / assets / 音声 / 画像 / 既存記事を含めていません。
GitHubへは ZIP を解凍し、その中身をリポジトリのルートへアップロードしてください。
公開中の data.json と assets は維持してください。

注意：URLの「自動判定」で普通のページは外部リンクになります。画像は.jpg/.pngなど、音源は.mp3、動画は.mp4のURLで判定します。
拡張子の無い画像URLは「画像」を明示的に選んでください。
ギャラリー画像はファイルアップロードでも追加できます。HTTPSに対応する直接ファイルURLのみ外部ファイルとして表示できます。

「ファイルを選択」で画像を選択 → 適用 → 保存・公開 の順で更新できます。
ページの表示と実機でのGitHub書き込みはこのZIPに含まれません。
