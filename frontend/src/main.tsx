import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { AppLocalization } from './locales/AppLocalization'
import RootPage from './pages/RootPage'

document.documentElement.lang = AppLocalization.current.locale
document.title = AppLocalization.current.pageTitle

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <RootPage />
  </StrictMode>,
)
