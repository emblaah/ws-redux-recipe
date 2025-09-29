import { createSelector } from "@reduxjs/toolkit";
import type { RootState } from "../../app/store";

// Base selector
export const selectFavorites = (state: RootState) => state.favorites.items;

// Alphabetically sorted favorites
export const selectFavoritesSorted = createSelector(
  [selectFavorites],
  (favorites) => [...favorites].sort((a, b) => a.name.localeCompare(b.name))
);

// Filter by cuisine
export const selectFavoritesByCuisine = createSelector(
  [selectFavorites, (_state: RootState, cuisine: string) => cuisine],
  (favorites, cuisine) =>
    favorites.filter((recipe) =>
      recipe.cuisine.toLowerCase().includes(cuisine.toLowerCase())
    )
);

export const selectFavoritesByDifficulty = createSelector(
  [selectFavorites, (_state: RootState, difficulty: string) => difficulty],
  (favorites, difficulty) =>
    favorites.filter(
      (recipe) => recipe.difficulty.toLowerCase() === difficulty.toLowerCase()
    )
);
