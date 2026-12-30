import { GeoPage } from '@/components/GeoPage'
import { geoPages } from '@/content/datamoshing'
import { howToDatamoshDe } from '@/content/datamoshing.de'
import type { Lang } from '@/content/types'

/** /how-to-datamosh and /de/how-to-datamosh: step-by-step guide */
export default function HowToDatamosh({ lang }: { lang: Lang }) {
  return <GeoPage page={lang === 'de' ? howToDatamoshDe : geoPages.howToDatamosh} />
}
