import { createSlice } from "@reduxjs/toolkit";
import type { PayloadAction } from "@reduxjs/toolkit";
import type { Recipe } from "../../types/recipe";

// Load favorites from localStorage
const loadFavoritesFromStorage = (): Recipe[] => {
  try {
    const stored = localStorage.getItem("favorites");
    return stored ? JSON.parse(stored) : [];
  } catch (error) {
    console.error("Failed to load favorites from localStorage:", error);
    return [];
  }
};

// Save favorites to localStorage
const saveFavoritesToStorage = (favorites: Recipe[]) => {
  try {
    localStorage.setItem("favorites", JSON.stringify(favorites));
  } catch (error) {
    console.error("Failed to save favorites to localStorage:", error);
  }
};

// Define a type for the slice state
interface FavoritesState {
  items: Recipe[];
}

// Define the initial state using that type
const initialState: FavoritesState = {
  items: loadFavoritesFromStorage(),
};

export const favoriteSlice = createSlice({
  name: "favorite",
  initialState,
  reducers: {
    addFavorite: (state, action: PayloadAction<Recipe>) => {
      const existingFavorite = state.items.find(
        (item) => item.id === action.payload.id
      );

      if (!existingFavorite) {
        state.items.push(action.payload);
        saveFavoritesToStorage(state.items);
      }
    },
    removeFavorite: (state, action: PayloadAction<number>) => {
      state.items = state.items.filter((fav) => fav.id !== action.payload);
      saveFavoritesToStorage(state.items);
    },
    clearFavorites: (state) => {
      state.items = [];
      saveFavoritesToStorage(state.items);
    },
  },
});

export const { addFavorite, removeFavorite, clearFavorites } =
  favoriteSlice.actions;

// Selector to get favorites from state
export const selectFavorites = (state: { favorites: FavoritesState }) =>
  state.favorites?.items || [];

export default favoriteSlice.reducer;
