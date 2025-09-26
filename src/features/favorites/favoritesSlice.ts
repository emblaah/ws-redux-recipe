import { createSlice } from "@reduxjs/toolkit";
import type { PayloadAction } from "@reduxjs/toolkit";
import type { Recipe } from "../../types/recipe";

// Define a type for the slice state
interface FavoritesState {
  items: Recipe[];
}

// Define the initial state using that type
const initialState: FavoritesState = {
  items: [],
};

export const favoriteSlice = createSlice({
  name: "favorite",
  initialState,
  reducers: {
    addFavorite: (state, action: PayloadAction<Recipe>) => {
      state.items.push(action.payload);
    },
    removeFavorite: (state, action: PayloadAction<number>) => {
      state.items = state.items.filter((fav) => fav.id !== action.payload);
    },
    clearFavorites: (state) => {
      state.items = [];
    },
  },
});

export const { addFavorite, removeFavorite, clearFavorites } =
  favoriteSlice.actions;

// Selector to get favorites from state
export const selectFavorites = (state: { favorites: FavoritesState }) =>
  state.favorites?.items || [];

export default favoriteSlice.reducer;
