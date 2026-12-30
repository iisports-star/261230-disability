import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router'
import { App } from './app/App'
import { NoticeProvider } from './app/notice'
import { SessionProvider } from './app/session'
import './index.css'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <SessionProvider>
        <NoticeProvider>
          <App />
        </NoticeProvider>
      </SessionProvider>
    </BrowserRouter>
  </StrictMode>,
)
