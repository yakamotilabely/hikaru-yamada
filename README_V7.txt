Hikaru Yamada v7 safe patch

Upload the files in this ZIP to the ROOT of github.com/yakamotilabely/hikaru-yamada (main branch).
Do NOT delete or replace data.json, site.js, style.css, admin/, or assets/.

Changes:
- Blog grouped by year and month, newest dates first (latest month initially)
- No generic Read / Listen / Details label on blog items; explicit source link only if the article has a URL
- Search across existing data.json, Japanese and English, with links to matching blog months
- Blog articles and search results remain dynamic; existing records preserved

After commit, reload blog.html and search.html (hard refresh).
