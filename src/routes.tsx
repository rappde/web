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
import KlannMini from './pages/KlannMini'
import KlannLinkage from './pages/KlannLinkage'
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
      { path: '/klann_mini', element: <KlannMini lang="en" />, entry: 'src/pages/KlannMini.tsx' },
      { path: '/de/klann_mini', element: <KlannMini lang="de" />, entry: 'src/pages/KlannMini.tsx' },
      { path: '/klann-linkage', element: <KlannLinkage />, entry: 'src/pages/KlannLinkage.tsx' },
      // datamoshing articles, English only
      { path: '/datamoshing', element: <Datamoshing />, entry: 'src/pages/Datamoshing.tsx' },
      { path: '/how-to-datamosh', element: <HowToDatamosh />, entry: 'src/pages/HowToDatamosh.tsx' },
      { path: '/datamoshing-tools', element: <DatamoshingTools />, entry: 'src/pages/DatamoshingTools.tsx' },
      { path: '/impressum', element: <Impressum />, entry: 'src/pages/Impressum.tsx' },
      { path: '/datenschutz', element: <Datenschutz />, entry: 'src/pages/Datenschutz.tsx' },
      { path: '/ausstellung', element: <Ausstellung />, entry: 'src/pages/Ausstellung.tsx' },
      { path: '*', element: <NotFound /> },
    ],
  },
]
