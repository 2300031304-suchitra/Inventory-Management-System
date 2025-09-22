import { BrowserRouter as Router, Routes, Route } from "react-router-dom"
import Layout from "./components/Layout"
import ConnectionStatus from "./components/ConnectionStatus"
import Dashboard from "./pages/Dashboard"
import Products from "./pages/Products"
import Suppliers from "./pages/Suppliers"
import Movements from "./pages/Movements"
import LowStock from "./pages/LowStock"
import Reports from "./pages/Reports"

function App() {
  return (
    <Router>
      <ConnectionStatus />
      <Layout>
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/products" element={<Products />} />
          <Route path="/suppliers" element={<Suppliers />} />
          <Route path="/movements" element={<Movements />} />
          <Route path="/low-stock" element={<LowStock />} />
          <Route path="/reports" element={<Reports />} />
        </Routes>
      </Layout>
    </Router>
  )
}

export default App
