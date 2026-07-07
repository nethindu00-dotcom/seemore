import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Home from './pages/Home.jsx';
import TeamRegistration from './pages/TeamRegistration.jsx';
import IndividualRegistration from './pages/IndividualRegistration.jsx';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/team" element={<TeamRegistration />} />
        <Route path="/individual" element={<IndividualRegistration />} />
      </Routes>
    </BrowserRouter>
  );
}
