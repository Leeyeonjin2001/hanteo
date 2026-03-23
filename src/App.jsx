import { BrowserRouter, Routes, Route } from 'react-router-dom'
import Layout from './components/Layout'
import Dashboard from './pages/Dashboard'
import WebtoonAnalysis from './pages/WebtoonAnalysis'
import StreamingAnalysis from './pages/StreamingAnalysis'
import YoutubeAnalysis from './pages/YoutubeAnalysis'

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route path="/" element={<Dashboard />} />
          <Route path="/webtoon" element={<WebtoonAnalysis />} />
          <Route path="/streaming" element={<StreamingAnalysis />} />
          <Route path="/youtube" element={<YoutubeAnalysis />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}

export default App
