import { GeoPage } from '@/components/GeoPage'
import { klannLinkage } from '@/content/klann-linkage'
import type { Lang } from '@/content/types'

/** /klann-linkage and /de/klann-linkage: how the leg works, leads to the N20 Mini */
export default function KlannLinkage({ lang }: { lang: Lang }) {
  return <GeoPage page={klannLinkage[lang]} />
}
