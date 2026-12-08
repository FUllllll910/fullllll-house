import { StrictMode, lazy, Suspense } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router'
import './index.css'
import App from './App.tsx'

const PlushPreview=lazy(()=>import('./components/PlushPreview'))
const plushReview=new URLSearchParams(window.location.search).get('preview')==='plush'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      {plushReview?<Suspense fallback={<p>正在准备玩偶预览…</p>}><PlushPreview/></Suspense>:<App />}
    </BrowserRouter>
  </StrictMode>,
)
