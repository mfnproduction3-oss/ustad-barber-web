# Ustad Barber — Veb qeydiyyat + Telegram bildirişi

## 1. Telegram bot yaratmaq

1. Telegramda **@BotFather**-ı tapıb `/newbot` yazın.
2. Bota ad verin (məs. `Ustad Barber Bot`) və istifadəçi adı (məs. `ustad_barber_bot`).
3. BotFather sizə bir **token** verəcək (görünüşü: `123456789:AAExxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx`). Bunu saxlayın — `TELEGRAM_BOT_TOKEN` olacaq.

## 2. Chat ID tapmaq (bildirişlərin gedəcəyi yer)

**Fərdi çat üçün (yalnız siz görəcəksiniz):**
1. Yaratdığınız bota Telegramda `/start` yazın.
2. Brauzerdə açın: `https://api.telegram.org/bot<TOKEN>/getUpdates`
3. Cavabda `"chat":{"id":123456789,...}` görünəcək — bu ədəd `TELEGRAM_CHAT_ID`-dir.

**Qrup üçün (bir neçə berber birlikdə görsün):**
1. Botu qrupa əlavə edin.
2. Qrupda istənilən mesaj yazın.
3. Eyni `getUpdates` linkini açın, `"chat":{"id":-100xxxxxxxxx,...}` mənfi ədədi kopyalayın.

## 3. Deploy etmək (Vercel — pulsuz)

1. [vercel.com](https://vercel.com)-da hesab yaradın (GitHub ilə daxil ola bilərsiniz).
2. Bu qovluğu (`berber_web/`) GitHub repo-suna yükləyin.
3. Vercel-də "New Project" → repo-nu seçin → Deploy.
4. Deploy bitdikdən sonra: **Project → Settings → Environment Variables** bölməsinə keçin və əlavə edin:
   - `TELEGRAM_BOT_TOKEN` = 2-ci addımdan aldığınız token
   - `TELEGRAM_CHAT_ID` = 2-ci addımdan tapdığınız ID
5. "Redeploy" edin ki, dəyişənlər aktivləşsin.
6. Sizə verilən URL (məs. `ustad-barber.vercel.app/qeydiyyat.html`) — bax addım 4.

## 4. QR kod hazırlamaq

Deploy olunan linki (`https://ustad-barber.vercel.app/qeydiyyat.html`) istənilən pulsuz QR generator saytında (məs. qr-code-generator.com) QR koda çevirib çap edin və salonda görünən yerdə asın.

## Necə işləyir

Müştəri QR kodu skan edir → səhifə açılır → adını yazır, xidmətləri seçir, istəsə kamera ilə tərzi önizləyir → "Təsdiqlə" düyməsi ilə sıra nömrəsi alır. Eyni anda arxa planda `/api/notify` funksiyası işə düşür və Telegram bota (deməli, birbaşa berberin telefonuna) ad, seçilən xidmətlər, ümumi qiymət və (çəkilibsə) şəkli olan bir bildiriş göndərir.
