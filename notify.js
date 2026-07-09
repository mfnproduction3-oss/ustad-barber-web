/**
 * POST /api/notify
 *
 * Müştəri veb səhifədə "Təsdiqlə" düyməsini sıxanda çağırılır və
 * bütün sifariş məlumatını (ad, xidmətlər, qiymət, varsa şəkil)
 * Telegram bot vasitəsilə birbaşa berberin çatına göndərir.
 *
 * TƏLƏB OLUNAN ENV DƏYİŞƏNLƏRİ (Vercel > Project Settings > Environment Variables):
 *   TELEGRAM_BOT_TOKEN  — @BotFather-dan alınan token
 *   TELEGRAM_CHAT_ID    — bildirişin gedəcəyi çatın ID-si (berberin özü və ya qrup)
 *
 * Bot token-i HEÇ VAXT frontend kodunda (qeydiyyat.html) saxlanılmır —
 * yalnız bu server tərəfində, env dəyişəni kimi qalır.
 */
export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Yalnız POST metoduna icazə verilir' });
    return;
  }

  const BOT_TOKEN = process.env.TELEGRAM_BOT_TOKEN;
  const CHAT_ID = process.env.TELEGRAM_CHAT_ID;

  if (!BOT_TOKEN || !CHAT_ID) {
    res.status(500).json({
      error: 'Bot konfiqurasiyası tamamlanmayıb: TELEGRAM_BOT_TOKEN / TELEGRAM_CHAT_ID env dəyişənləri tapılmadı.',
    });
    return;
  }

  try {
    const { queueNumber, name, styleLabel, services, total, photoDataUrl } = req.body;

    const serviceLines = (services || [])
      .map((s) => `• ${s.name} — ${s.price} AZN`)
      .join('\n');

    const text =
      `🔔 *Yeni müştəri — Sıra #${queueNumber}*\n\n` +
      `👤 *Ad:* ${escapeMarkdown(name)}\n` +
      `💇 *Tərz:* ${escapeMarkdown(styleLabel || 'seçilmədi')}\n\n` +
      `*Xidmətlər:*\n${serviceLines || '—'}\n\n` +
      `💰 *Ümumi: ${total} AZN*`;

    if (photoDataUrl) {
      // Müştəri kameradan şəkil çəkibsə — foto + izahat (caption) birlikdə göndərilir.
      const base64 = photoDataUrl.split(',')[1];
      const buffer = Buffer.from(base64, 'base64');
      const blob = new Blob([buffer], { type: 'image/jpeg' });

      const form = new FormData();
      form.append('chat_id', CHAT_ID);
      form.append('caption', text);
      form.append('parse_mode', 'Markdown');
      form.append('photo', blob, 'musteri.jpg');

      const tgRes = await fetch(`https://api.telegram.org/bot${BOT_TOKEN}/sendPhoto`, {
        method: 'POST',
        body: form,
      });
      const tgData = await tgRes.json();
      if (!tgData.ok) throw new Error(tgData.description || 'Telegram sendPhoto xətası');
    } else {
      // Şəkil çəkilməyibsə — sadəcə mətn mesajı.
      const tgRes = await fetch(`https://api.telegram.org/bot${BOT_TOKEN}/sendMessage`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ chat_id: CHAT_ID, text, parse_mode: 'Markdown' }),
      });
      const tgData = await tgRes.json();
      if (!tgData.ok) throw new Error(tgData.description || 'Telegram sendMessage xətası');
    }

    res.status(200).json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}

function escapeMarkdown(text) {
  return String(text).replace(/[_*[\]()~`>#+=|{}.!-]/g, '\\$&');
}
