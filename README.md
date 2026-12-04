# LOTOBET

Azərbaycan dilində açılan oyun kataloqu və virtual mükafat platforması. Brauzer seansı ərzində balans, bonuslar və əməliyyat tarixçəsi birlikdə yenilənir. İnterfeysin əlavə dil seçimləri mövcuddur.

## Lokal yoxlama

Açıq mənbəli slot demoları APEXSLOTS tərəfindən yayımlanan rəsmi səhifələrdə açılır. Bu keçidlər LOTObet balansını daşımır. Kataloqda istifadə olunan dəyişdirilməmiş üzlüklər © 2026 [APEXSLOTS](https://apexslots.eu), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). LOTObet Originals üzlükləri bu layihə üçün hazırlanıb.

Originals və ödəniş sandbox-u Neon-da ayrı virtual balanslardan və ayrı əməliyyat tarixçələrindən istifadə edir. Ödəniş sandbox-u üçün canlı PSP qoşulmayıb. Sınaq hadisələri 300 saniyə vaxt pəncərəsi və HMAC-SHA256 imzası ilə yoxlanılır. İmza Unix vaxtı, yeni sətir və dəqiq JSON sorğu baytları üzərindən hesablanır.

Originals raundunda server toxumunun SHA-256 öhdəliyi mərcdən əvvəl göstərilir. Raundun UUID-si təkrarlanmayan identifikatordur. HMAC-SHA256 açarı server toxumudur. Mesaj raund ID-si, müştəri toxumu, seçim etiketi və sayğacdan ibarət JSON massividir. Qeyri-bərabər paylanmaya səbəb olan baytlar atılır. Plinko etiketləri pin:0–pin:7, Mines etiketləri mine:0–mine:2, Dino etiketləri dino:0–dino:11, Crash etiketləri crash:1–crash:12 olur.

Plinko səkkiz müstəqil ikili addım və 6.00, 2.00, 1.00, 0.80, 0.60, 0.80, 1.00, 2.00, 6.00 əmsalları ilə, qəpiyə yuvarlaqlaşdırmadan əvvəl, 90.46875% nəzəri geri ödəniş verir. Crash-də hər addımda sağ qalma ehtimalı 9/10, Dino-da 3/4, Mines-da i-ci uğurlu addım ehtimalı (13-i)/(16-i) olur (i sıfırdan başlayır). Əvvəlcədən seçilmiş çıxış pilləsində nəzəri geri ödəniş P × floor(98/P) / 100 olur, burada P həmin pilləyə qədər sağ qalma ehtimalıdır. Son ödəniş tam qəpiyə aşağı yuvarlaqlaşdırılır.

Node.js 24 istifadə edin.

```sh
npm ci
npm run lint
npm test
npm run build
npm run preview
```

Lokal inkişaf üçün `npm run dev` istifadə edin. API marşrutları Vercel Functions vasitəsilə işləyir. Hesab və admin girişini yalnız konfiqurasiya edilmiş Supabase layihəsində sınaqdan keçirin.

## Vercel

| Parametr | Dəyər |
| --- | --- |
| Framework Preset | Vite |
| Root Directory | Layihənin kök qovluğu |
| Node.js | 24.x |
| Install Command | `npm ci` |
| Build Command | `npm run lint && npm run build` |
| Output Directory | `dist` |
| Environment variables | Kataloq və açılış üçün `BIGBANG_API_KEY` |

`vercel.json` səhifə ünvanlarını tətbiqə yönləndirir. Statik fayllar birbaşa təqdim olunur və mövcud olmayan API ünvanları 404 qaytarır.

## Virtual balans və provayder

Saytdakı virtual məbləğlər AZN formatında göstərilir. Fırlatmalar ayrıca sayılır. Balans və tarixçə brauzer seansında saxlanılır. Depozit və çıxarış bölmələri məlumat göstərir və ödəniş başlatmır.

## BigBang Sandbox

Kataloq `/api/games/catalog` vasitəsilə açara görünən Core oyunlarından yığılır. Oyun açılışı `/api/games/launch` ünvanından serverdə yaradılır. Server yalnız Sandbox açarını qəbul edir. `BIGBANG_WALLET_MODE` standart olaraq `demo` olur və oyun provayderin virtual balansı ilə açılır. LOTOBET-in AZN balansı ayrı qalır.

Seamless callbacks üçün ayrılmış Supabase/PostgreSQL bazasında [db/bigbang-sandbox.sql](db/bigbang-sandbox.sql) sxemini tətbiq edin. Vercel-də `BIGBANG_DATABASE_URL` (Supabase layihə origin-i), `BIGBANG_DATABASE_KEY` (server service role açarı) və `BIGBANG_WALLET_MODE=seamless` təyin edin. Bu rejim Sandbox oyun balansını və son hərəkətləri ayrıca göstərir. Məbləğlər tam qəpik vahidlərində saxlanılır. Balans və əməliyyat jurnalı bir verilənlər bazası tranzaksiyasında dəyişir.

| BigBang Sandbox paneli | LOTObet ünvanı |
| --- | --- |
| `user_data` (GET) | `https://lotobet.vercel.app/api/wallet/user` |
| `balance_change` (POST) | `https://lotobet.vercel.app/api/wallet/balance` |
| Webhook (POST) | `https://lotobet.vercel.app/api/webhook` |

Webhook üçün paneldə həmin Sandbox inteqrasiyasına məxsus ayrıca secret yaradın. Vercel-də `BIGBANG_WEBHOOK_SECRET` və BigBang-ın təsdiqlədiyi başlıq adı ilə `BIGBANG_WEBHOOK_SIGNATURE_HEADER` təyin edin. Webhook imzası xam JSON üzərindən yoxlanılır. Hadisələr Sandbox jurnalına yazılır və balansı dəyişmir.

[Rəsmi API müqaviləsi](https://api.bigbangcasino.bet/docs/agent.md)

## LOTObet hesabları və kataloq idarəetməsi

Mövcud LOTObet layihəsinin Vercel Production mühitinə ayrılmış Supabase layihəsi qoşulur. Sxemi əvvəlcə Supabase SQL Editor-da tətbiq et: `db/lotobet-platform.sql`. Sonra project origin, anon/publishable key və service role key üçün müvafiq `LOTOBET_SUPABASE_` prefiksli dəyişənlərini `.env.example` faylındakı adlarla konfiqurasiya et. Service role açarı yalnız serverdə saxlanılır.

Supabase Auth-da e-poçt təsdiqini aktivləşdir, Site URL-ni `https://lotobet.vercel.app` olaraq təyin et və `https://lotobet.vercel.app/login` keçidini icazəli siyahıya əlavə et. Administrator rolunu yalnız təsdiqlənmiş hesabın server metadata-sına təyin et. Nümunədəki UUID yerinə həmin hesabın Auth ID-sini yaz:

```sql
update auth.users
set raw_app_meta_data = coalesce(raw_app_meta_data, '{}'::jsonb)
  || '{"lotobet_role":"admin"}'::jsonb
where id = '<AUTH_USER_UUID>';
```

Admin həmin hesabla `/admin` ünvanından daxil olur. Kataloq dəyişiklikləri SQL bazasında versiyalı saxlanılır. Ana səhifə təsdiqlənmiş dəyişiklikləri növbəti açılışda və açıq qaldığı zaman təxminən hər dəqiqə yeniləyir.

Şans çarxı yalnız əlaqəli hesaba aid, ən azı 17 ₼ olan təsdiqlənmiş mədaxilə bir çevirmə ayırır. Bu buraxılış ödəniş qəbulu açmır. Gələcəkdə həmin qeydlər yalnız ödənişləri təsdiqləyən etibarlı serverdən yazılmalıdır. BigBang Sandbox vahidləri LOTObet mədaxili kimi qəbul edilmir.
