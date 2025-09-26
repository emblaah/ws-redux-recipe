export interface Recipe {
  id: number;
  name: string;
  cuisine: string;
  difficulty: string;
  mealType: string[];
  image: string;
  ingredients: string[];
  instructions: string[];
  favorite?: boolean;
}

export interface RecipeSearchResponse {
  recipes: Recipe[];
  total: number;
  skip: number;
  limit: number;
}
