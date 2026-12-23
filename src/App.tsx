import { pieces } from './data/pieces'

function App() {
  return (
    <main>
      <h1>Ceramics</h1>
      <p>{pieces.length === 0 ? 'Works coming soon.' : `${pieces.length} works`}</p>
    </main>
  )
}

export default App
