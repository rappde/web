import { GeoPage } from '@/components/GeoPage'
import { n20Motor } from '@/content/n20-motor'
import type { Lang } from '@/content/types'

/** /n20-motor and /de/n20-motor: dimensions and printed fits */
export default function N20Motor({ lang }: { lang: Lang }) {
  return <GeoPage page={n20Motor[lang]} />
}
