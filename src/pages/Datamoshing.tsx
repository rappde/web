import { GeoPage } from '@/components/GeoPage'
import { geoPages } from '@/content/datamoshing'
import { datamoshingDe } from '@/content/datamoshing.de'
import type { Lang } from '@/content/types'

/** /datamoshing and /de/datamoshing: "What is datamoshing?" */
export default function Datamoshing({ lang }: { lang: Lang }) {
  return <GeoPage page={lang === 'de' ? datamoshingDe : geoPages.datamoshing} />
}
