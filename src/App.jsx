import { Routes, Route } from 'react-router-dom'
import BottomNav from './components/BottomNav'
import SongsList from './sections/songs/SongsList'
import SongPlayer from './sections/songs/SongPlayer'
import WordsPlaceholder from './sections/words/WordsPlaceholder'
import SentencesPlaceholder from './sections/sentences/SentencesPlaceholder'

export default function App() {
  return (
    <div style={{ minHeight: '100svh', backgroundColor: '#070712', display: 'flex', flexDirection: 'column' }}>
      <main style={{ flex: 1, paddingBottom: '64px', overflow: 'hidden' }}>
        <Routes>
          <Route path="/" element={<SongsList />} />
          <Route path="/songs/:id" element={<SongPlayer />} />
          <Route path="/words" element={<WordsPlaceholder />} />
          <Route path="/sentences" element={<SentencesPlaceholder />} />
        </Routes>
      </main>
      <BottomNav />
    </div>
  )
}
