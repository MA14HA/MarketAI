import { Routes, Route } from 'react-router-dom'
import Layout from './components/Layout'
import Dashboard from './pages/Dashboard'
import BrandCampaign from './pages/BrandCampaign'
import ContentHub from './pages/ContentHub'
import Repurposing from './pages/Repurposing'
import AdCopy from './pages/AdCopy'
import SentimentIntel from './pages/SentimentIntel'
import ContentCalendar from './pages/ContentCalendar'

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Layout />}>
        <Route index element={<Dashboard />} />
        <Route path="brand" element={<BrandCampaign />} />
        <Route path="content" element={<ContentHub />} />
        <Route path="repurpose" element={<Repurposing />} />
        <Route path="adcopy" element={<AdCopy />} />
        <Route path="sentiment" element={<SentimentIntel />} />
        <Route path="calendar" element={<ContentCalendar />} />
      </Route>
    </Routes>
  )
}
