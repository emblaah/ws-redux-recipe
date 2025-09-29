import { useParams } from "react-router-dom";
import { useGetRecipeByIdQuery } from "../features/recipes/recipesApi";
import { Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import type { AppDispatch, RootState } from "../app/store";
import {
  addFavorite,
  removeFavorite,
} from "../features/favorites/favoritesSlice";

function RecipeDetail() {
  const { id } = useParams<{ id: string }>();
  const dispatch = useDispatch<AppDispatch>();
  const favorites = useSelector((state: RootState) => state.favorites.items);

  const { data: recipe, error, isLoading } = useGetRecipeByIdQuery(Number(id));

  const isFavorite = recipe
    ? Boolean(favorites.find((fav) => fav.id === recipe.id))
    : false;

  const handleToggleFavorite = () => {
    if (!recipe) return;

    if (isFavorite) {
      dispatch(removeFavorite(recipe.id));
    } else {
      dispatch(addFavorite(recipe));
    }
  };

  if (isLoading) return <div>Loading recipe...</div>;
  if (error) return <div>Error loading recipe</div>;
  if (!recipe) return <div>Recipe not found</div>;

  return (
    <div>
      <Link
        to="/"
        className="text-blue-600 hover:text-blue-800 underline mb-4 inline-block">
        ← Back to Search
      </Link>
      <h1>{recipe.name}</h1>
      {/* Favorites Button */}
      <button
        onClick={handleToggleFavorite}
        className={`px-6 py-3 rounded-lg font-semibold`}>
        {isFavorite ? "Remove from Favorites" : "Add to Favorites"}
      </button>
      <img src={recipe.image} alt={recipe.name} />
      <p>Cuisine: {recipe.cuisine}</p>
      <p>Difficulty: {recipe.difficulty}</p>
      <h3>Ingredients:</h3>
      <ul>
        {recipe.ingredients.map((ingredient, index) => (
          <li key={index}>{ingredient}</li>
        ))}
      </ul>
      <h3>Instructions:</h3>
      <ol>
        {recipe.instructions.map((instruction, index) => (
          <li key={index}>{instruction}</li>
        ))}
      </ol>
    </div>
  );
}

export default RecipeDetail;
