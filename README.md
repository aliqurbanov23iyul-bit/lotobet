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
| Environment variables | Bu buraxılış üçün tələb olunmur |

`vercel.json` səhifə ünvanlarını tətbiqə yönləndirir. Statik fayllar birbaşa təqdim olunur və mövcud olmayan API ünvanları 404 qaytarır.

## Virtual balans və provayder

Saytdakı virtual məbləğlər AZN formatında göstərilir. Fırlatmalar ayrıca sayılır. Balans və tarixçə brauzer seansında saxlanılır. Depozit və çıxarış bölmələri məlumat göstərir və ödəniş başlatmır.

Arxivdə provayder adapteri, oyun ID-ləri, sessiya endpoint-i, Wallet Callback müqaviləsi və server hesabları yoxdur. Buna görə provayder oyunları əlçatan deyil. Provayderin AZN dəstəyi, sessiya yaradılması, callback imzası və balans sinxronizasiyası provayderin rəsmi sənədləri və Sandbox giriş məlumatları ilə yoxlanmalıdır.

İnteqrasiya əlavə olunanda açarlar server mühitində saxlanmalıdır. Sandbox və Live endpoint-ləri, etimadnamələri və balans qeydləri ayrıca konfiqurasiya edilməlidir. Provayderin qəbul etdiyi valyuta təsdiq edilmədən virtual AZN balansı ilə oyun cüzdanı arasında məbləğ ötürülməməlidir.

