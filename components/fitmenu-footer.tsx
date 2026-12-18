import Link from 'next/link'

const LINKEDIN_PROFILE_URL = 'https://www.linkedin.com/in/enes-%C3%A7%C4%B1nar-ulus-397091455?utm_source=share_via&utm_content=profile&utm_medium=member_android'
const TIKTOK_PROFILE_URL = 'https://www.tiktok.com/@ciko.build?_r=1&_t=ZS-9CAFUV1piuf'
const INSTAGRAM_PROFILE_URL = 'https://www.instagram.com/ciko.build?fqnt=MTh1anp3ZzhraW43dw=='
const YOUTUBE_PROFILE_URL = 'https://www.youtube.com/@ciko.build01?si=LEWrJhULauyWZE6v'

export function FitMenuFooter() {
  return (
    <footer className="mt-14 border-t border-[#293029] pt-6 text-xs text-[#879188]">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-medium tracking-tight">FitMenu · Founder: Enes Çınar Ulus (born December 2011)</span>
          <div className="flex items-center gap-2 text-[#aeb7aa]">
            <a
              href={TIKTOK_PROFILE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold transition hover:text-[#b7ff2a] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#b7ff2a]"
              aria-label="Enes Çınar Ulus TikTok Profile"
            >
              · TikTok
            </a>
            <a
              href={INSTAGRAM_PROFILE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold transition hover:text-[#b7ff2a] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#b7ff2a]"
              aria-label="Enes Çınar Ulus Instagram Profile"
            >
              · Instagram
            </a>
            <a
              href={YOUTUBE_PROFILE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold transition hover:text-[#b7ff2a] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#b7ff2a]"
              aria-label="Enes Çınar Ulus YouTube Profile"
            >
              · YouTube
            </a>
            <a
              href={LINKEDIN_PROFILE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold transition hover:text-[#b7ff2a] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#b7ff2a]"
              aria-label="Enes Çınar Ulus LinkedIn Profile"
            >
              · LinkedIn
            </a>
          </div>
        </div>
        <nav aria-label="Legal and company information" className="flex flex-wrap gap-x-5 gap-y-2">
          <Link href="/about" className="transition hover:text-[#b7ff2a] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#b7ff2a]">About</Link>
          <Link href="/privacy" className="transition hover:text-[#b7ff2a] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#b7ff2a]">Privacy Policy</Link>
          <Link href="/terms" className="transition hover:text-[#b7ff2a] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#b7ff2a]">Terms of Service</Link>
        </nav>
      </div>
    </footer>
  )
}

