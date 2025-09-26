import { configureStore } from "@reduxjs/toolkit";
import { recipeApi } from "../features/recipes/recipesApi";
import { favoriteSlice } from "../features/favorites/favoritesSlice";

// ...

export const store = configureStore({
  reducer: {
    ["recipeApi"]: recipeApi.reducer,
    ["favorites"]: favoriteSlice.reducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware().concat(recipeApi.middleware),
});

export type RootState = ReturnType<typeof store.getState>;

export type AppDispatch = typeof store.dispatch;
