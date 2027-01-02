import { SITE_URL } from '@/lib/site'

interface SendWelcomeEmailOptions {
  toEmail: string
  userName?: string
}

export function renderWelcomeEmailHtml(toEmail: string, userName?: string): string {
  const greeting = userName ? `Hello ${userName},` : 'Hello,'
  const logoUrl = `${SITE_URL}/fitmenu-logo.jpeg`
  const proUrl = `${SITE_URL}/pro`

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Welcome to FitMenu!</title>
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
                Welcome to the Family
              </div>
              <h1 style="margin: 0 0 14px 0; font-size: 26px; font-weight: 900; line-height: 1.25; color: #17251c; letter-spacing: -0.04em;">
                We are thrilled to have you with us!
              </h1>
              <p style="margin: 0; font-size: 15px; line-height: 1.6; color: #465b4c;">
                ${greeting} Hitting your fitness targets doesn&apos;t mean giving up social dinners or delicious meals. FitMenu is your companion to make the smartest macro choices anywhere you eat.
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
                          <h3 style="margin: 0 0 4px 0; font-size: 15px; font-weight: 800; color: #17251c;">AI Photo Nutrition Scanner</h3>
                          <p style="margin: 0; font-size: 13px; line-height: 1.5; color: #465b4c;">Snap a photo of your plate and get instant calorie and macronutrient estimates in seconds.</p>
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
                          🍔
                        </td>
                        <td style="vertical-align: top; padding-left: 12px;">
                          <h3 style="margin: 0 0 4px 0; font-size: 15px; font-weight: 800; color: #17251c;">22,000+ Restaurant Meals Database</h3>
                          <p style="margin: 0; font-size: 13px; line-height: 1.5; color: #465b4c;">Search calories, protein, and macros from 100+ national restaurant chains instantly.</p>
                        </td>
                      </tr>
                    </table>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- CTA Button -->
          <tr>
            <td style="padding: 8px 32px 32px 32px; text-align: center;">
              <a href="${SITE_URL}" target="_blank" style="display: inline-block; background-color: #244b35; color: #ffffff; font-size: 15px; font-weight: 800; text-decoration: none; padding: 14px 32px; border-radius: 12px; box-shadow: 0 4px 10px rgba(36, 75, 53, 0.2);">
                Open FitMenu Dashboard &rarr;
              </a>
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="padding: 24px 32px; background-color: #f4f6f2; border-top: 1px solid #e1e8df; text-align: center;">
              <p style="margin: 0 0 6px 0; font-size: 12px; font-weight: 700; color: #17251c;">
                FitMenu · Founder: Enes Cinar Ulus
              </p>
              <p style="margin: 0; font-size: 11px; color: #708b76;">
                Need help? Reach out anytime at <a href="mailto:gymcalai3@gmail.com" style="color: #244b35; text-decoration: underline;">gymcalai3@gmail.com</a>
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

export async function sendWelcomeEmail({ toEmail, userName }: SendWelcomeEmailOptions) {
  const apiKey = process.env.RESEND_API_KEY
  const domain = process.env.RESEND_EMAIL_DOMAIN || 'resend.dev'

  if (!apiKey) {
    console.warn('[WelcomeEmail] RESEND_API_KEY is not configured.')
    return { success: false, reason: 'missing_api_key' }
  }

  try {
    const fromAddress = domain === 'resend.dev' ? 'FitMenu <onboarding@resend.dev>' : `FitMenu <welcome@${domain}>`
    const html = renderWelcomeEmailHtml(toEmail, userName)

    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: fromAddress,
        to: [toEmail],
        subject: 'Welcome to FitMenu - Your Nutrition Intelligence Platform',
        html,
      }),
    })

    if (!response.ok) {
      const err = await response.json().catch(() => ({}))
      console.error('[WelcomeEmail] Failed to send email via Resend:', err)
      return { success: false, error: err }
    }

    const data = await response.json()
    return { success: true, data }
  } catch (error) {
    console.error('[WelcomeEmail] Unexpected error sending welcome email:', error)
    return { success: false, error }
  }
}
