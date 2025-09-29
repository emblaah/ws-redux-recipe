import { useDispatch, useSelector } from "react-redux";
import { useSearchRecipesQuery } from "../features/recipes/recipesApi";
import type { AppDispatch } from "../app/store";
import type { Recipe } from "../types/recipe";
import {
  addFavorite,
  removeFavorite,
  clearFavorites,
} from "../features/favorites/favoritesSlice";
import { useState, useMemo } from "react";
import { Link } from "react-router-dom";
import useDebounce from "../hooks/useDebounce";
import { selectFavoritesSorted } from "../features/favorites/favoritesSelectors";

function HomePage() {
  const [query, setQuery] = useState("");
  const [cuisineFilter, setCuisineFilter] = useState("");
  const [difficultyFilter, setDifficultyFilter] = useState("");
  const [sortType, setSortType] = useState<
    "none" | "alphabetical" | "difficulty"
  >("none");

  const debouncedQuery = useDebounce(query, 300);

  // Redux hooks
  const dispatch = useDispatch<AppDispatch>();
  const sortedFavorites = useSelector(selectFavoritesSorted);

  // API query
  const { data, error, isLoading, isFetching, refetch } = useSearchRecipesQuery(
    { q: debouncedQuery },
    { skip: false } // Always fetch, even if query is empty
  );

  // Filter and sort API results (not favorites)
  const filteredAndSortedRecipes = useMemo(() => {
    if (!data?.recipes) return [];

    let recipes = [...data.recipes];

    // Apply cuisine filter
    if (cuisineFilter) {
      recipes = recipes.filter((recipe) =>
        recipe.cuisine.toLowerCase().includes(cuisineFilter.toLowerCase())
      );
    }

    // Apply difficulty filter
    if (difficultyFilter) {
      recipes = recipes.filter(
        (recipe) =>
          recipe.difficulty.toLowerCase() === difficultyFilter.toLowerCase()
      );
    }

    // Apply sorting
    if (sortType === "alphabetical") {
      recipes.sort((a, b) => a.name.localeCompare(b.name));
    } else if (sortType === "difficulty") {
      const difficultyOrder = { Easy: 1, Medium: 2, Hard: 3 };
      recipes.sort(
        (a, b) =>
          (difficultyOrder[a.difficulty as keyof typeof difficultyOrder] ||
            999) -
          (difficultyOrder[b.difficulty as keyof typeof difficultyOrder] || 999)
      );
    }

    return recipes;
  }, [data?.recipes, cuisineFilter, difficultyFilter, sortType]);

  const handleRetry = () => {
    refetch();
  };

  const isFavorite = (recipeId: number) => {
    return Boolean(sortedFavorites.find((fav) => fav.id === recipeId));
  };

  const handleToggleFavorite = (recipe: Recipe) => {
    if (isFavorite(recipe.id)) {
      dispatch(removeFavorite(recipe.id));
    } else {
      dispatch(addFavorite(recipe));
    }
  };

  // Get unique cuisines and difficulties for filter dropdowns
  const availableCuisines = useMemo(() => {
    if (!data?.recipes) return [];
    return [...new Set(data.recipes.map((recipe) => recipe.cuisine))].sort();
  }, [data?.recipes]);

  const availableDifficulties = useMemo(() => {
    if (!data?.recipes) return [];
    return [...new Set(data.recipes.map((recipe) => recipe.difficulty))].sort();
  }, [data?.recipes]);

  return (
    <div className="container mx-auto p-4 flex flex-col justify-center">
      <h1 className="font-semibold">Recipe Search</h1>

      {/* Search Input */}
      <div className="mb-4">
        <input
          className="p-2 border"
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search recipes..."
        />
        <p className="text-sm mt-1">
          Searching for: "{debouncedQuery}" (debounced)
        </p>
      </div>

      {/* Filter and Sort Controls for API Results */}
      {data?.recipes && (
        <div className="mb-4 p-4 border rounded ">
          <h3 className="font-semibold mb-2">Filter & Sort Search Results:</h3>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Cuisine Filter */}
            <div>
              <label className="block text-sm font-medium mb-1">
                Filter by Cuisine:
              </label>
              <select
                value={cuisineFilter}
                onChange={(e) => setCuisineFilter(e.target.value)}
                className="p-2 border rounded w-full">
                <option value="">All Cuisines</option>
                {availableCuisines.map((cuisine) => (
                  <option key={cuisine} value={cuisine}>
                    {cuisine}
                  </option>
                ))}
              </select>
            </div>

            {/* Difficulty Filter */}
            <div>
              <label className="block text-sm font-medium mb-1">
                Filter by Difficulty:
              </label>
              <select
                value={difficultyFilter}
                onChange={(e) => setDifficultyFilter(e.target.value)}
                className="p-2 border rounded w-full">
                <option value="">All Difficulties</option>
                {availableDifficulties.map((difficulty) => (
                  <option key={difficulty} value={difficulty}>
                    {difficulty}
                  </option>
                ))}
              </select>
            </div>

            {/* Sort Options */}
            <div>
              <label className="block text-sm font-medium mb-1">Sort by:</label>
              <select
                value={sortType}
                onChange={(e) =>
                  setSortType(
                    e.target.value as "none" | "alphabetical" | "difficulty"
                  )
                }
                className="p-2 border rounded w-full">
                <option value="none">Default Order</option>
                <option value="alphabetical">Name (A-Z)</option>
                <option value="difficulty">Difficulty (Easy → Hard)</option>
              </select>
            </div>
          </div>

          {/* Clear Filters Button */}
          {(cuisineFilter || difficultyFilter || sortType !== "none") && (
            <button
              onClick={() => {
                setCuisineFilter("");
                setDifficultyFilter("");
                setSortType("none");
              }}
              className="mt-2 px-3 py-1 rounded text-sm">
              Clear All Filters
            </button>
          )}

          {/* Results Count */}
          <p className="mt-2 text-sm ">
            Showing {filteredAndSortedRecipes.length} of {data.total} recipes
          </p>
        </div>
      )}

      {/* Error handling */}
      {error && (
        <div className="error-container mb-4 p-4 border rounded">
          <div>Error fetching recipes: {error.toString()}</div>
          <button onClick={handleRetry} className="mt-2 px-4 py-2 rounded">
            Try Again
          </button>
        </div>
      )}

      {(isLoading || isFetching) && (
        <div className="text-center py-4">Loading recipes...</div>
      )}

      {/* Filtered and Sorted Search Results */}
      {data && (
        <div className="mb-8">
          <h2 className="text-xl font-semibold mb-4">
            Search Results
            {(cuisineFilter || difficultyFilter || sortType !== "none") &&
              " (Filtered/Sorted)"}
          </h2>

          {filteredAndSortedRecipes.length === 0 ? (
            <p className="">
              {data.recipes.length === 0
                ? `No recipes found for "${debouncedQuery}"`
                : "No recipes match your current filters."}
            </p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredAndSortedRecipes.map((recipe) => (
                <div
                  key={recipe.id}
                  className="border rounded-lg p-4 shadow-sm hover:shadow-md transition-shadow">
                  <img
                    src={recipe.image}
                    alt={recipe.name}
                    className="w-full h-40 object-cover rounded mb-3"
                  />
                  <h3 className="text-lg font-semibold mb-2">{recipe.name}</h3>
                  <p className="text-sm mb-1">
                    <span className="font-medium">Cuisine:</span>{" "}
                    {recipe.cuisine}
                  </p>
                  <p className="text-sm mb-1">
                    <span className="font-medium">Difficulty:</span>{" "}
                    {recipe.difficulty}
                  </p>
                  <p className="text-sm mb-3">
                    <span className="font-medium">Meal Type:</span>{" "}
                    {recipe.mealType}
                  </p>

                  <div className="flex flex-col gap-2">
                    <Link
                      to={`/recipe/${recipe.id}`}
                      className="text-blue-600 underline text-sm text-center">
                      View Full Recipe
                    </Link>

                    <button
                      onClick={() => handleToggleFavorite(recipe)}
                      className={`px-3 py-1 rounded text-sm font-medium`}>
                      {isFavorite(recipe.id)
                        ? "Remove from Favorites"
                        : "Add to Favorites"}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Favorites Section */}
      <div className="border-t pt-6">
        <h2 className="text-xl font-semibold mb-4">
          My Favorites ({sortedFavorites.length})
        </h2>

        {sortedFavorites.length > 0 && (
          <button
            onClick={() => dispatch(clearFavorites())}
            className="mb-4 px-4 py-2 rounded">
            Clear All Favorites
          </button>
        )}

        {sortedFavorites.length === 0 ? (
          <p>No favorites yet! Add some recipes to your favorites.</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {sortedFavorites.map((recipe) => (
              <div key={recipe.id} className="border rounded-lg p-4 shadow-sm">
                <img
                  src={recipe.image}
                  alt={recipe.name}
                  className="w-full h-32 object-cover rounded mb-2"
                />
                <h3 className="font-semibold mb-1">{recipe.name}</h3>
                <p className="text-sm mb-2">Cuisine: {recipe.cuisine}</p>
                <p className="text-sm mb-2">Difficulty: {recipe.difficulty}</p>
                <p className="text-sm mb-2">Meal Type: {recipe.mealType}</p>

                <div className="flex flex-col gap-2">
                  <Link
                    to={`/recipe/${recipe.id}`}
                    className="text-blue-600 hover:text-blue-800 underline text-sm text-center">
                    View Full Recipe
                  </Link>
                  <button
                    onClick={() => dispatch(removeFavorite(recipe.id))}
                    className="px-3 py-1 rounded text-sm">
                    Remove from Favorites
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default HomePage;
