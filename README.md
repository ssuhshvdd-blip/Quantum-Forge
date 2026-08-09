# Qazanc Skaner — Bulud Qurulumu

Bu qovluq skaneri **buludda daimi** saxlamaq üçün lazım olan hər şeyi ehtiva edir:
istifadəçi qeydiyyatı, admin təsdiqi və bütün skaner öz backend-i (server) ilə işləyir,
Claude söhbətindən asılı deyil.

**Platform: Cloudflare Pages + D1** — seçdim çünki tamamilə **pulsuzdur** (kredit kartı
tələb etmir), 7/24 aktivdir (yuxuya getmir), və mürəkkəb server idarəçiliyi lazım deyil.

---

## Nə daxildir

```
index.html              → Skanerin özü (frontend)
functions/api/*.js       → Backend (qeydiyyat, giriş, admin təsdiqi)
functions/_utils.js      → Paylaşılan köməkçi kod
schema.sql               → Verilənlər bazası quruluşu
```

Qeyd: Binance və CoinGecko sorğuları **əvvəlki kimi birbaşa brauzerdən** gedir —
bunlar dəyişməyib, backend yalnız istifadəçi/admin sistemini idarə edir.

---

## Addım 1 — GitHub-a yüklə

1. [github.com](https://github.com) hesabın yoxdursa, pulsuz yarat.
2. Yeni repository yarat: **New repository** → ad ver (məs. `qazanc-skaner`) → **Create**.
3. Repo səhifəsində **Add file → Upload files** düyməsinə bas.
4. Bu qovluqdakı **bütün fayl və qovluqları** (`index.html`, `functions/` qovluğu bütünlüklə, `schema.sql`) sürüşdürüb burax.
5. **Commit changes**.

## Addım 2 — Cloudflare hesabı

1. [dash.cloudflare.com/sign-up](https://dash.cloudflare.com/sign-up) — pulsuz qeydiyyat (kart tələb olunmur).

## Addım 3 — Pages layihəsini yarat

1. Cloudflare paneldə: **Workers & Pages** → **Create** → **Pages** sekməsi → **Connect to Git**.
2. GitHub hesabını bağla, yuxarıda yaratdığın repo-nu seç.
3. Build ayarları:
   - **Build command**: boş saxla
   - **Build output directory**: `/`
4. **Save and Deploy** bas. Bir neçə saniyəyə saytın `xxx.pages.dev` linki hazır olacaq (hələ giriş işləməyəcək — əvvəlcə verilənlər bazası lazımdır).

## Addım 4 — D1 verilənlər bazası yarat

1. Cloudflare paneldə: **Workers & Pages** → **D1** → **Create database**.
2. Ad ver (məs. `qazanc-skaner-db`) → **Create**.
3. Yaranan bazanın səhifəsində **Console** sekməsinə keç.
4. Bu qovluqdakı `schema.sql` faylının **bütün məzmununu** kopyala, konsola yapışdır, **Execute** bas. (İki cədvəl yaranacaq: `users` və `admin_config`.)

## Addım 5 — Bazanı Pages layihəsinə bağla

1. Pages layihənin səhifəsinə qayıt → **Settings** → **Functions** (bəzən **Bindings** adlanır) → **D1 database bindings** → **Add binding**.
2. **Variable name**: `DB` (mütləq bu cür yaz, kiçik/böyük hərf fərqli olmasın — kodda belə istifadə olunub)
3. **D1 database**: Addım 4-də yaratdığın bazanı seç → **Save**.
4. Binding aktiv olması üçün: **Deployments** sekməsində son deploy-un yanındakı **Retry deployment** (və ya yenidən **Deploy**) düyməsinə bas.

## Addım 6 — Hazırdır

1. `xxx.pages.dev` linkini aç.
2. İlk açılışda "**Admin**" sekməsindən öz admin şifrəni qur (bu, sənin sonrakı bütün girişlərin üçün şifrə olacaq).
2. Başqaları "**Qeydiyyat**"dan keçdikdə, sənin **ADMIN PANEL** düyməndən onları təsdiqləyə/rədd edə bilərsən.
3. İstəsən, Cloudflare-də **Custom domains** bölməsindən öz domenini (məs. `skaner.sənindomenin.az`) bağlaya bilərsən.

---

## Vacib qeydlər

- Şifrələr serverdə hash-lənərək saxlanılır (SHA-256 + təsadüfi salt), açıq mətn saxlanmır — amma bu, bank-səviyyəli təhlükəsizlik deyil, şəxsi/kiçik qrup aləti üçün kifayətdir.
- Sessiya (giriş vəziyyəti) brauzer yaddaşında saxlanmır — səhifəni yeniləsən yenidən daxil olmaq lazımdır, amma hesabın özü D1-də daimi qalır.
- Cloudflare-in pulsuz limiti: gündə 100,000 sorğu, D1-də gündə 100,000 yazma/5 milyon oxuma — kiçik/orta qrup üçün çox-çox kifayətdir, adətən heç vaxt görməyəcəksən.
- Bu fayl artıq **Claude söhbətindəki artefakt versiyasından fərqlidir** (o versiya `window.storage` istifadə edir və yalnız Claude.ai daxilində işləyir). Bu qovluqdakı versiya isə həqiqi bulud üçündür.

---

## Müştəri ↔ Admin Mesajlaşma

Bu versiyaya daxili mesajlaşma sistemi əlavə olunub:

- **Giriş icazəsi gözləyən (pending) və ya rədd edilmiş (denied) istifadəçilər** belə, giriş ekranında "💬 Admin-ə mesaj yaz" düyməsi ilə sənə birbaşa yaza bilər (məsələn "hesabım niyə təsdiqlənmir?").
- **Təsdiqlənmiş istifadəçilər** tətbiqin içində yuxarıdakı **DƏSTƏK** düyməsindən sənə yaza bilər.
- Sən (admin) **ADMIN PANEL**-i açanda ən üstdə **"Müştəri Mesajları"** bölməsi görünür — oxunmamış mesaj sayı qırmızı nöqtə ilə göstərilir. Klik edib cavab yaza bilərsən.
- Hər istifadəçi sətrində (gözləyən/təsdiqlənmiş/rədd edilmiş — fərq etməz) əlavə **"MESAJ"** düyməsi var — istəsən özün əvvəlcə mesaj göndərə bilərsən.
- Söhbət pəncərəsi açıq olduqda hər 5 saniyədə özü yenilənir (yeni mesaj gələndə səhifəni yeniləməyə ehtiyac yoxdur).

### Artıq deploy etmisənsə (bazanı yeniləmə lazımdır)

Əgər bu layihəni əvvəllər deploy etmisənsə, D1 konsoluna yalnız **`migration_messages.sql`** faylının məzmununu yapışdırıb **Execute** et (`schema.sql`-i təkrar işə salmağa ehtiyac yoxdur, çünki `CREATE TABLE IF NOT EXISTS` istifadə olunub — zərəri olmaz, amma tələb olunmur). Sonra GitHub repo-na yeni faylları (functions/api/messages-*.js, functions/api/admin-messages-*.js, yenilənmiş index.html) yüklə — Cloudflare Pages avtomatik yenidən deploy edəcək.

Yeni deploy edirsənsə, sadəcə adi `schema.sql`-i işə sal — mesajlar cədvəli artıq onun içindədir.

