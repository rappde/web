import { Outlet } from 'react-router-dom'
import type { RouteRecord } from 'vite-react-ssg'
import { RouteErrorBoundary } from './components/RouteErrorBoundary'
import Home from './pages/Home'
import MoshUnit from './pages/MoshUnit'
import Datamoshing from './pages/Datamoshing'
import HowToDatamosh from './pages/HowToDatamosh'
import DatamoshingTools from './pages/DatamoshingTools'
import Impressum from './pages/Impressum'
import Datenschutz from './pages/Datenschutz'
import Tools from './pages/Tools'
import PhotoUnit from './pages/PhotoUnit'
import N20Mini from './pages/N20Mini'
import KlannLinkage from './pages/KlannLinkage'
import N20Motor from './pages/N20Motor'
import FfmpegDatamosh from './pages/FfmpegDatamosh'
import Ausstellung from './pages/Ausstellung'
import NotFound from './pages/NotFound'

// EN at "/", DE at "/de"

// one pathless layout route so a single errorElement catches everything
// (mostly stale loader JSON after a deploy, see RouteErrorBoundary)
export const routes: RouteRecord[] = [
  {
    element: <Outlet />,
    errorElement: <RouteErrorBoundary />,
    children: [
      { path: '/', element: <Home />, entry: 'src/pages/Home.tsx' },
      { path: '/de', element: <Home lang="de" />, entry: 'src/pages/Home.tsx' },
      { path: '/tools', element: <Tools />, entry: 'src/pages/Tools.tsx' },
      { path: '/mosh_unit', element: <MoshUnit lang="en" />, entry: 'src/pages/MoshUnit.tsx' },
      { path: '/de/mosh_unit', element: <MoshUnit lang="de" />, entry: 'src/pages/MoshUnit.tsx' },
      { path: '/photo_unit', element: <PhotoUnit lang="en" />, entry: 'src/pages/PhotoUnit.tsx' },
      { path: '/de/photo_unit', element: <PhotoUnit lang="de" />, entry: 'src/pages/PhotoUnit.tsx' },
      { path: '/n20_mini', element: <N20Mini lang="en" />, entry: 'src/pages/N20Mini.tsx' },
      { path: '/de/n20_mini', element: <N20Mini lang="de" />, entry: 'src/pages/N20Mini.tsx' },
      { path: '/klann-linkage', element: <KlannLinkage lang="en" />, entry: 'src/pages/KlannLinkage.tsx' },
      { path: '/de/klann-linkage', element: <KlannLinkage lang="de" />, entry: 'src/pages/KlannLinkage.tsx' },
      { path: '/n20-motor', element: <N20Motor lang="en" />, entry: 'src/pages/N20Motor.tsx' },
      { path: '/de/n20-motor', element: <N20Motor lang="de" />, entry: 'src/pages/N20Motor.tsx' },
      { path: '/datamoshing', element: <Datamoshing lang="en" />, entry: 'src/pages/Datamoshing.tsx' },
      { path: '/de/datamoshing', element: <Datamoshing lang="de" />, entry: 'src/pages/Datamoshing.tsx' },
      { path: '/how-to-datamosh', element: <HowToDatamosh lang="en" />, entry: 'src/pages/HowToDatamosh.tsx' },
      { path: '/de/how-to-datamosh', element: <HowToDatamosh lang="de" />, entry: 'src/pages/HowToDatamosh.tsx' },
      // English only
      { path: '/ffmpeg-datamosh', element: <FfmpegDatamosh />, entry: 'src/pages/FfmpegDatamosh.tsx' },
      { path: '/datamoshing-tools', element: <DatamoshingTools />, entry: 'src/pages/DatamoshingTools.tsx' },
      { path: '/impressum', element: <Impressum />, entry: 'src/pages/Impressum.tsx' },
      { path: '/datenschutz', element: <Datenschutz />, entry: 'src/pages/Datenschutz.tsx' },
      { path: '/ausstellung', element: <Ausstellung />, entry: 'src/pages/Ausstellung.tsx' },
      { path: '*', element: <NotFound /> },
    ],
  },
]
