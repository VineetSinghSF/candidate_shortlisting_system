import { BrowserRouter, Routes, Route } from "react-router-dom";
import Navbar from "./components/Navbar";
import Home from "./components/Home";
import CandidateForm from "./components/CandidateForm";
import CandidateList from "./components/CandidateList";
import JobMatch from "./components/JobMatch";
import SavedCandidates from "./components/SavedCandidates";

function App() {
  return (
    <BrowserRouter>
      <Navbar />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/add" element={<CandidateForm />} />
        <Route path="/candidates" element={<CandidateList />} />
        <Route path="/match" element={<JobMatch />} />
        <Route path="/saved" element={<SavedCandidates />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;