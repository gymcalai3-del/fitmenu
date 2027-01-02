import Link from 'next/link'

const TIKTOK_PROFILE_URL = 'https://www.tiktok.com/@ciko.build?_r=1&_t=ZS-9CAFUV1piuf'
const INSTAGRAM_PROFILE_URL = 'https://www.instagram.com/ciko.build?fqnt=MTh1anp3ZzhraW43dw=='
const YOUTUBE_PROFILE_URL = 'https://www.youtube.com/@ciko.build01?si=LEWrJhULauyWZE6v'
const SUPPORT_EMAIL = 'gymcalai3@gmail.com'

export function FitMenuFooter() {
  return (
    <footer className="mt-14 border-t border-[#d5ded4] pt-6 text-xs text-[#465b4c]">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-medium tracking-tight">FitMenu · Founder: Enes Çınar Ulus</span>
          <div className="flex items-center gap-2 text-[#465b4c]">
            <a
              href={TIKTOK_PROFILE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold transition hover:text-[#244b35] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#244b35]"
              aria-label="Enes Çınar Ulus TikTok Profile"
            >
              · TikTok
            </a>
            <a
              href={INSTAGRAM_PROFILE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold transition hover:text-[#244b35] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#244b35]"
              aria-label="Enes Çınar Ulus Instagram Profile"
            >
              · Instagram
            </a>
            <a
              href={YOUTUBE_PROFILE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold transition hover:text-[#244b35] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#244b35]"
              aria-label="Enes Çınar Ulus YouTube Profile"
            >
              · YouTube
            </a>
          </div>
        </div>
        <nav aria-label="Legal and company information" className="flex flex-wrap items-center gap-x-5 gap-y-2">
          <Link href="/about" className="transition hover:text-[#244b35] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#244b35]">About</Link>
          <Link href="/privacy" className="transition hover:text-[#244b35] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#244b35]">Privacy Policy</Link>
          <Link href="/terms" className="transition hover:text-[#244b35] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#244b35]">Terms of Service</Link>
          <a
            href={`mailto:${SUPPORT_EMAIL}`}
            className="transition hover:text-[#244b35] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#244b35]"
            aria-label="Contact FitMenu Support"
          >
            Support
          </a>
        </nav>
      </div>
    </footer>
  )
}
