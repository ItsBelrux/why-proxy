export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Sadece POST izinli' });
  }

  // URL'den key'i al: /send/abc123xyz → key = abc123xyz
  const urlParts = req.url.split('/');
  const key = urlParts[urlParts.length - 1];

  // Buraya kullanıcıların key'lerini ve webhook'larını koyacaksın
  // Botun her yeni kullanıcı için yeni key üretip buraya eklemesi lazım (manuel veya veritabanı ile)
  const allowed = {
    "default-test-key-1234567890": "https://discord.com/api/webhooks/TEST_ID/TEST_TOKEN",  // test için koy
    // Botun üreteceği her kullanıcı için yeni satır ekle: "unique-key-xyz": "kullanıcının webhook'u"
  };

  const targetWebhook = allowed[key];
  if (!targetWebhook) {
    return res.status(403).json({ error: 'Geçersiz veya yetkisiz key' });
  }

  try {
    const body = await req.text();  // Roblox script'in gönderdiği JSON (embed, mesaj vs.)
    const response = await fetch(targetWebhook, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: body || undefined,
    });
    const data = await response.text();
    res.status(response.status).send(data);
  } catch (err) {
    res.status(500).json({ error: 'Proxy hatası' });
  }
}
