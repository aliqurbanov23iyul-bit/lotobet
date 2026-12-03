# LOTOBET

Azərbaycan dilində açılan oyun kataloqu və virtual mükafat platforması. Brauzer seansı ərzində balans, bonuslar və əməliyyat tarixçəsi birlikdə yenilənir. İnterfeysin əlavə dil seçimləri mövcuddur.

## Lokal yoxlama

Node.js 24 istifadə edin.

```sh
npm ci
npm run lint
npm test
npm run build
npm run preview
```

Lokal inkişaf üçün `npm run dev` istifadə edin. Brauzerdə işləyən hesab və admin prototipləri yalnız inkişaf rejimində görünür.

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
