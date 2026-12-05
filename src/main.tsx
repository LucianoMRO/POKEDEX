// Ponto de entrada do app: monta o componente <App /> dentro da <div id="root"> do index.html
// e carrega os estilos globais (index.css = base/reset, game.css = tema de videogame).
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import './game.css'
import './brilho.css'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
