Hikaru Yamada Official Website — v8 patch (2026-12-01)

Changes:
- Remove the Blog 'Source / 関連リンク' label and link. Original URLs remain in data.json.
- Do not render an uploaded media filename as a caption, across all pages.
- Keep manually-written descriptive captions when they are not filenames.
- New file uploads in Website Manager start with an empty optional caption.
- Retain Blog date descending sort, year/month archive, and site search from v7.

IMPORTANT: This ZIP intentionally excludes data.json and all assets.
It will not erase posts, media uploads or artwork.

Deployment:
1. Extract this ZIP.
2. Upload the extracted files and admin folder into the ROOT of
   https://github.com/yakamotilabely/hikaru-yamada/upload/main
3. Commit changes. Do not upload the enclosing ZIP or its parent folder.
4. Hard reload your public blog and another page with media.

Developer checks: node --check on JS sources and ZIP integrity.
