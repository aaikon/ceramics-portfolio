import { WorksGrid } from './components/WorksGrid/WorksGrid'
import { pieces } from './data/pieces'

function App() {
  return (
    <>
      <header className="site-header">
        <h1>Ceramics</h1>
      </header>
      <main className="works">
        <WorksGrid pieces={pieces} />
      </main>
    </>
  )
}

export default App
