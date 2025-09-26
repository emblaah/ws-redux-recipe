// Need to use the React-specific entry point to import createApi
import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import type { Recipe, RecipeSearchResponse } from "../../types/recipe";

// Define a service using a base URL and expected endpoints
export const recipeApi = createApi({
  reducerPath: "recipeApi",
  baseQuery: fetchBaseQuery({ baseUrl: "https://dummyjson.com/" }),
  endpoints: (builder) => ({
    getRecipeById: builder.query<Recipe, number>({
      query: (id) => `recipes/${id}`,
    }),
    searchRecipes: builder.query<RecipeSearchResponse, { q: string }>({
      query: ({q}) => `recipes/search?q=${q}`,
    }),
  }),
});


export const { useGetRecipeByIdQuery, useSearchRecipesQuery } = recipeApi;
