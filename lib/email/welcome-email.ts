import { SITE_URL } from '@/lib/site'

interface SendWelcomeEmailOptions {
  toEmail: string
  userName?: string
}

export function renderWelcomeEmailHtml(toEmail: string, userName?: string): string {
  const greeting = userName ? `Merhaba ${userName},` : 'Merhaba,'
  const logoUrl = `${SITE_URL}/fitmenu-logo.jpeg`
  const proUrl = `${SITE_URL}/pro`

  return `<!DOCTYPE html>
<html lang="tr">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>FitMenu'ye Hoş Geldiniz!</title>
  <!--[if mso]>
  <style type="text/css">
    body, table, td {font-family: Arial, Helvetica, sans-serif !important;}
  </style>
  <![endif]-->
</head>
<body style="margin: 0; padding: 0; background-color: #f7f8f4; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; -webkit-font-smoothing: antialiased; color: #17251c;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color: #f7f8f4; width: 100% !important; margin: 0; padding: 32px 12px;">
    <tr>
      <td align="center">
        <!-- Container Table -->
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="max-width: 600px; width: 100%; background-color: #ffffff; border-radius: 20px; border: 1px solid #d5ded4; overflow: hidden; box-shadow: 0 4px 12px rgba(23, 37, 28, 0.04);">
          
          <!-- Header with Logo -->
          <tr>
            <td style="padding: 28px 32px 20px 32px; background-color: #ffffff; border-bottom: 1px solid #edf2eb; text-align: center;">
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0">
                <tr>
                  <td align="center">
                    <table role="presentation" cellspacing="0" cellpadding="0" border="0">
                      <tr>
                        <td style="vertical-align: middle;">
                          <img src="${logoUrl}" alt="FitMenu Logo" width="44" height="44" style="display: block; border-radius: 10px; border: 1px solid rgba(36, 75, 53, 0.2); object-fit: cover;" />
                        </td>
                        <td style="vertical-align: middle; padding-left: 12px; text-align: left;">
                          <span style="font-size: 22px; font-weight: 900; letter-spacing: -0.04em; color: #17251c; text-decoration: none;">Fit<span style="color: #244b35;">Menu</span></span>
                        </td>
                      </tr>
                    </table>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Hero Section -->
          <tr>
            <td style="padding: 32px 32px 16px 32px; text-align: left;">
              <div style="display: inline-block; background-color: #ecf8d6; color: #244b35; font-size: 11px; font-weight: 800; text-transform: uppercase; letter-spacing: 0.15em; padding: 6px 14px; border-radius: 9999px; margin-bottom: 16px;">
                Aramıza Hoş Geldiniz 🥗
              </div>
              <h1 style="margin: 0 0 14px 0; font-size: 26px; font-weight: 900; line-height: 1.25; color: #17251c; letter-spacing: -0.04em;">
                Bizi tercih ettiğiniz için çok mutluyuz!
              </h1>
              <p style="margin: 0; font-size: 15px; line-height: 1.6; color: #465b4c;">
                ${greeting} Beslenme hedeflerinize ulaşırken sosyal hayatınızdan ve lezzetli yemeklerden vazgeçmek zorunda değilsiniz. FitMenu, dışarıda veya evde yerken en akıllı seçimleri yapmanız için yanınızda.
              </p>
            </td>
          </tr>

          <!-- Features Cards Section -->
          <tr>
            <td style="padding: 16px 32px 24px 32px;">
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color: #fbfcf9; border: 1px solid #e1e8df; border-radius: 14px; margin-bottom: 14px;">
                <tr>
                  <td style="padding: 18px 20px;">
                    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0">
                      <tr>
                        <td width="36" style="vertical-align: top; font-size: 22px; line-height: 1;">
                          📸
                        </td>
                        <td style="vertical-align: top; padding-left: 12px;">
                          <h3 style="margin: 0 0 4px 0; font-size: 15px; font-weight: 800; color: #17251c;">
                            Her Yerde Yapay Zeka Fotoğraf Analizi
                          </h3>
                          <p style="margin: 0; font-size: 13px; line-height: 1.5; color: #465b4c;">
                            Nerede yemek yerseniz yiyin, tabağınızın fotoğrafını yükleyin. FitMenu anında porsiyon, kalori ve protein-karb-yağ makrolarını hesaplar.
                          </p>
                        </td>
                      </tr>
                    </table>
                  </td>
                </tr>
              </table>

              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color: #fbfcf9; border: 1px solid #e1e8df; border-radius: 14px; margin-bottom: 14px;">
                <tr>
                  <td style="padding: 18px 20px;">
                    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0">
                      <tr>
                        <td width="36" style="vertical-align: top; font-size: 22px; line-height: 1;">
                          🍽️
                        </td>
                        <td style="vertical-align: top; padding-left: 12px;">
                          <h3 style="margin: 0 0 4px 0; font-size: 15px; font-weight: 800; color: #17251c;">
                            Restoran Menü Filtresi: Daha Az Kalori, Daha Çok Protein
                          </h3>
                          <p style="margin: 0; font-size: 13px; line-height: 1.5; color: #465b4c;">
                            Dışarıda sipariş verirken kararsız kalmayın. Menüdeki en yüksek proteinli ve en düşük kalorili temiz alternatifleri tek tıkla listeleyin.
                          </p>
                        </td>
                      </tr>
                    </table>
                  </td>
                </tr>
              </table>

              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color: #fbfcf9; border: 1px solid #e1e8df; border-radius: 14px;">
                <tr>
                  <td style="padding: 18px 20px;">
                    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0">
                      <tr>
                        <td width="36" style="vertical-align: top; font-size: 22px; line-height: 1;">
                          💡
                        </td>
                        <td style="vertical-align: top; padding-left: 12px;">
                          <h3 style="margin: 0 0 4px 0; font-size: 15px; font-weight: 800; color: #17251c;">
                            Küçük Bir İpucu: Her Öğünde Kullanmayı Unutmayın!
                          </h3>
                          <p style="margin: 0; font-size: 13px; line-height: 1.5; color: #465b4c;">
                            Yemek yemeden önce FitMenu'yü açıp analiz yapmak sadece 5 saniyenizi alır ama günün sonunda yüzlerce gereksiz kaloriden kurtarır.
                          </p>
                        </td>
                      </tr>
                    </table>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Primary CTA Button -->
          <tr>
            <td align="center" style="padding: 8px 32px 28px 32px;">
              <table role="presentation" cellspacing="0" cellpadding="0" border="0">
                <tr>
                  <td align="center" style="border-radius: 12px; background-color: #244b35;">
                    <a href="${SITE_URL}" target="_blank" style="font-size: 15px; font-weight: 800; color: #ffffff; text-decoration: none; padding: 14px 32px; border-radius: 12px; display: inline-block; border: 1px solid #244b35;">
                      FitMenu'yü Hemen Kullanmaya Başla &rarr;
                    </a>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Pro Upgrade Section -->
          <tr>
            <td style="padding: 0 32px 32px 32px;">
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color: #ecf8d6; border: 1px solid #cbe1a8; border-radius: 16px;">
                <tr>
                  <td style="padding: 22px 24px; text-align: left;">
                    <p style="margin: 0 0 4px 0; font-size: 12px; font-weight: 800; text-transform: uppercase; letter-spacing: 0.1em; color: #244b35;">
                      ★ FitMenu Pro
                    </p>
                    <h3 style="margin: 0 0 8px 0; font-size: 17px; font-weight: 900; color: #17251c; letter-spacing: -0.02em;">
                      İstediğiniz Zaman Gönül Rahatlığıyla Pro'ya Geçin
                    </h3>
                    <p style="margin: 0 0 16px 0; font-size: 13px; line-height: 1.5; color: #35503e;">
                      Sınırsız yapay zeka fotoğraf analizi, günlük beslenme günlüğü ve kişisel makro hedefleri için hazır hissettiğinizde dilediğiniz an Pro plana geçiş yapabilirsiniz. Hiçbir gizli ücret veya zorlama yok!
                    </p>
                    <a href="${proUrl}" target="_blank" style="font-size: 13px; font-weight: 800; color: #244b35; text-decoration: underline;">
                      Pro Özellikleri ve Avantajları İnceleyin &rarr;
                    </a>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Sign-off & Footer -->
          <tr>
            <td style="padding: 24px 32px 32px 32px; background-color: #fcfdfa; border-top: 1px solid #edf2eb; text-align: center;">
              <p style="margin: 0 0 8px 0; font-size: 14px; font-weight: 700; color: #17251c;">
                Sağlıklı ve yüksek proteinli günler dileriz!
              </p>
              <p style="margin: 0 0 16px 0; font-size: 13px; color: #465b4c;">
                FitMenu Ekibi &bull; <a href="${SITE_URL}" style="color: #244b35; text-decoration: none; font-weight: 600;">fitmenu-ai.com</a>
              </p>
              <p style="margin: 0; font-size: 11px; color: #87968b; line-height: 1.4;">
                Bu e-posta ${toEmail} adresiyle FitMenu'de yeni bir hesap açıldığı için gönderilmiştir.
              </p>
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>
</body>
</html>`
}

export function renderWelcomeEmailText(toEmail: string, userName?: string): string {
  const greeting = userName ? `Merhaba ${userName},` : 'Merhaba,'
  return `${greeting}

FitMenu ailesine hoş geldiniz! Bizi tercih ettiğiniz için çok mutluyuz.

Beslenme hedeflerinize ulaşırken sosyal hayatınızdan ve lezzetli yemeklerden vazgeçmek zorunda değilsiniz. FitMenu, dışarıda veya evde yerken en akıllı seçimleri yapmanız için yanınızda.

FİTMENU İLE NELER YAPABİLİRSİNİZ?
1. Her Yerde Yapay Zeka Fotoğraf Analizi:
   Nerede olursanız olun, tabağınızın fotoğrafını yükleyin; anında kalori, protein, karbonhidrat ve yağ değerlerini öğrenin.
   
2. Restoran Menü Filtresi:
   Dışarıda sipariş verirken menüyü FitMenu ile filtreleyin. En az kaloriyle en yüksek proteini alabileceğiniz temiz alternatifleri anında keşfedin.

3. Kullanmayı Alışkanlık Haline Getirin:
   Yemek yemeden önce FitMenu'yü açmayı unutmayın! Küçük tercihler, büyük fiziksel değişimler yaratır.

FİTMENU PRO'YU KEŞFEDİN:
İhtiyaç duyduğunuz her an, gönül rahatlığıyla FitMenu Pro'ya geçebilirsiniz. Sınırsız fotoğraf analizi ve günlük beslenme günlüğü için:
${SITE_URL}/pro

FitMenu'yü hemen kullanmaya başlayın:
${SITE_URL}

Sağlıklı ve yüksek proteinli günler dileriz,
FitMenu Ekibi
${SITE_URL}
`
}

export async function sendWelcomeEmail({ toEmail, userName }: SendWelcomeEmailOptions) {
  const apiKey = process.env.RESEND_API_KEY
  if (!apiKey) {
    console.warn('[FitMenu Email] RESEND_API_KEY is not configured. Skipping welcome email.')
    return { success: false, error: 'RESEND_API_KEY is not configured' }
  }

  const configuredDomain = process.env.RESEND_EMAIL_DOMAIN?.trim()
  let fromAddress = 'FitMenu <bilgi@fitmenu-ai.com>'

  if (configuredDomain) {
    if (configuredDomain.includes('@')) {
      fromAddress = configuredDomain.includes('<') ? configuredDomain : `FitMenu <${configuredDomain}>`
    } else {
      fromAddress = `FitMenu <bilgi@${configuredDomain}>`
    }
  }

  const html = renderWelcomeEmailHtml(toEmail, userName)
  const text = renderWelcomeEmailText(toEmail, userName)

  try {
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: fromAddress,
        to: [toEmail],
        subject: "FitMenu'ye Hoş Geldiniz! 🥗 Dışarıda Yerken Daha Az Kalori, Daha Çok Protein",
        html,
        text,
      }),
    })

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}))
      console.error('[FitMenu Email] Resend API error:', response.status, errorData)
      
      // If domain verification failed or sending with custom domain failed, try fallback
      if (response.status === 403 && fromAddress.includes('@fitmenu-ai.com')) {
        const fallbackRes = await fetch('https://api.resend.com/emails', {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${apiKey}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            from: 'FitMenu <onboarding@resend.dev>',
            to: [toEmail],
            subject: "FitMenu'ye Hoş Geldiniz! 🥗 Dışarıda Yerken Daha Az Kalori, Daha Çok Protein",
            html,
            text,
          }),
        })
        if (fallbackRes.ok) {
          const fallbackData = await fallbackRes.json()
          return { success: true, data: fallbackData }
        }
      }

      return { success: false, error: errorData }
    }

    const data = await response.json()
    console.log('[FitMenu Email] Welcome email successfully sent to', toEmail, data)
    return { success: true, data }
  } catch (err) {
    console.error('[FitMenu Email] Error sending welcome email:', err)
    return { success: false, error: err instanceof Error ? err.message : 'Unknown error' }
  }
}
