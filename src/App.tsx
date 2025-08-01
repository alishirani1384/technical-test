import chartData from './data/data.json';
import Chart from './components/Chart';
import './App.css'
import type { ChartData } from './types';

function App() {
  const typedChartData = chartData as ChartData[];

  return (
    <div className="App">
      <header className="App-header">
        <h1>D3.js Chart Dashboard</h1>
      </header>
      <main>
        {typedChartData.map((chart, index) => (
          <Chart
            key={index}
            title={chart.title}
            data={chart.data}
          />
        ))}
      </main>
    </div>
  )
}

export default App
