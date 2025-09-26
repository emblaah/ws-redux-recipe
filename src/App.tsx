import { useDispatch, useSelector } from "react-redux";
import "./App.css";
import { useSearchRecipesQuery } from "./features/recipes/recipesApi";
import type { AppDispatch, RootState } from "./app/store";
import type { Recipe } from "./types/recipe";
import {
  addFavorite,
  removeFavorite,
  clearFavorites,
} from "./features/favorites/favoritesSlice";
import { useState } from "react";

function App() {
  const [query, setQuery] = useState("pasta");
  // hooks
  const dispatch = useDispatch<AppDispatch>();
  const favorites = useSelector((state: RootState) => state.favorites.items);

  const { data, error, isLoading, isFetching } = useSearchRecipesQuery(
    { q: query },
    { skip: !query.trim() }
  );

  const isFavorite = (recipeId: number) => {
    return Boolean(favorites.find((fav) => fav.id === recipeId));
  };

  const handleToggleFavorite = (recipe: Recipe) => {
    if (isFavorite(recipe.id)) {
      dispatch(removeFavorite(recipe.id));
    } else {
      dispatch(addFavorite(recipe));
    }
  };

  return (
    <div>
      <h1 className="font-semibold">Recipe Search</h1>
      {/* Search Input */}
      <div>
        <input
          className="p-2 border"
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search recipes..."
        />
      </div>

      {error && <div>Error fetching recipes</div>}
      {(isLoading || isFetching) && <div>Loading...</div>}

      {data && data.recipes && (
        <div>
          {data.recipes.length === 0 ? (
            <p>No recipes found for "{query}"</p>
          ) : (
            <div className="grid grid-cols-3 gap-4">
              {data.recipes.map((recipe) => (
                <div
                  key={recipe.id}
                  className="border p-4 my-2 flex flex-col items-center">
                  <h3 className="text-2xl font-semibold">{recipe.name}</h3>
                  <p>Cuisine: {recipe.cuisine}</p>
                  <p>Difficulty: {recipe.difficulty}</p>
                  <p>Meal Type: {recipe.mealType.join(", ")}</p>
                  <img
                    src={recipe.image}
                    alt={recipe.name}
                    className="w-32 h-32 object-cover"
                  />
                  <a
                    href={`https://dummyjson.com/recipes/${recipe.id}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-blue-500 underline text-sm mb-2">
                    View JSON Details
                  </a>
                  <button
                    className="mt-2 p-2"
                    onClick={() => handleToggleFavorite(recipe)}>
                    {isFavorite(recipe.id)
                      ? "Remove from Favorites"
                      : "Add to Favorites"}
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      <div className="favorites-section">
        <h2>Favorites total: {favorites.length}</h2>
        {favorites.length > 0 && (
          <button
            onClick={() => dispatch(clearFavorites())}
            className="clear-all">
            Clear All Favorites
          </button>
        )}

        {favorites.length === 0 ? (
          <p>No favorites yet!</p>
        ) : (
          <div className="grid grid-cols-3 gap-4 ">
            {favorites.map((recipe: Recipe) => (
              <div
                key={recipe.id}
                className="border p-4 my-2 flex flex-col items-center">
                <h3 className="text-2xl font-semibold">{recipe.name}</h3>
                <p>Cuisine: {recipe.cuisine}</p>
                <img
                  src={recipe.image}
                  alt={recipe.name}
                  className="w-32 h-32 object-cover"
                />
                <a
                  href={`https://dummyjson.com/recipes/${recipe.id}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-blue-500 underline text-sm mb-2">
                  View JSON Details
                </a>

                <button
                  onClick={() => dispatch(removeFavorite(recipe.id))}
                  className="remove-favorite">
                  Remove
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default App;
