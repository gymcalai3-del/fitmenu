import type { Metadata } from 'next'

import { LegalPage } from '@/components/legal-page'

export const metadata: Metadata = {
  title: 'Hakkında | FitMenu',
  description: 'FitMenu hakkında bilgi edinin. Kurucusu: 2011 Aralık doğumlu Enes Çınar Ulus.',
}

const sections = [
  {
    heading: 'FitMenu Nedir?',
    content: 'FitMenu, kullanıcıların restoran menülerini ve besin değerlerini kişisel beslenme hedefleriyle pratik bir şekilde karşılaştırmasını sağlar. 22.000\'den fazla restoran menü içeriği, protein, karbonhidrat, yağ, lif, şeker ve sodyum gibi yayınlanmış tüm besin değerlerini tek bir çatı altında sunar.',
  },
  {
    heading: 'FitMenu Pro',
    content: 'FitMenu Pro, yemek fotoğrafından kalori, makro besinler ve öğün dengesini hızlıca tahmin eden yapay zeka destekli pratik bir araç sunar. Fotoğraf analizi tahmini besin değerleri sağlayarak günlük kalori ve makro takibinizi kolaylaştırır.',
  },
  {
    heading: 'Kurucusu',
    content: 'FitMenu\'nün kurucusu 2011 Aralık doğumlu Enes Çınar Ulus\'tur. Yıllardır yazılım ve internet projeleri geliştirerek edindiği büyük tecrübe ile FitMenu\'yü kullanıcıların sağlıklı beslenme ve menü seçimlerini kolaylaştırmak amacıyla kurmuştur.',
  },
]

export default function AboutPage() {
  return (
    <LegalPage
      title="Hakkında"
      eyebrow="FitMenu Hikayesi & Vizyonumuz"
      description="Pratik beslenme bilgisi günlük tercihleri zorlaştırmamalı, kolaylaştırmalıdır. FitMenu, binlerce restoran menüsünü, kalori ve makro analizlerini herkes için kolay ve erişilebilir kılar."
      sections={sections}
    />
  )
}
