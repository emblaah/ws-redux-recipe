import { Route, Routes } from "react-router-dom";
import RecipeDetail from "./components/RecipeDetail";
import HomePage from "./components/HomePage";

function App() {
  return (
    <div>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/recipe/:id" element={<RecipeDetail />} />
      </Routes>
    </div>
  );
}

export default App;
