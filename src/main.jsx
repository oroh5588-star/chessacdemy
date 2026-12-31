import React from 'react'
import { createRoot } from 'react-dom/client'
import { HashRouter, MemoryRouter } from 'react-router-dom'
import '@fontsource-variable/fredoka/wght.css'
import '@fontsource-variable/rubik'
import '@fontsource/secular-one/400.css'
import '@fontsource-variable/assistant'
import '@fontsource/ibm-plex-sans-hebrew/400.css'
import '@fontsource/ibm-plex-sans-hebrew/500.css'
import '@fontsource/ibm-plex-sans-hebrew/700.css'
import './styles.css'
import { applySkin, savedSkin } from './components/Skins.jsx'
import App from './App.jsx'
import { AuthProvider, PREVIEW } from './lib/auth.jsx'
import { ProgressProvider } from './lib/progress.jsx'

applySkin(savedSkin())
const Router = PREVIEW ? MemoryRouter : HashRouter
createRoot(document.getElementById('root')).render(<React.StrictMode><Router><AuthProvider><ProgressProvider><App /></ProgressProvider></AuthProvider></Router></React.StrictMode>)
