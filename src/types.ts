export interface Ingredient {
  name: string;
  amount: string;
}

export interface Recommendation {
  name: string;
  reason: string;
  time: string;
  difficulty: string;
}

export interface Recipe {
  time: string;
  difficulty: string;
  ingredients: Ingredient[];
  seasonings: Ingredient[];
  missingIngredients: { name: string }[];
  steps: string[];
}

export interface AnalysisResult {
  ingredients: Ingredient[];
  recommendations: Recommendation[];
}

export interface Preferences {
  salty: number;
  sweet: number;
  spicy: number;
}

export interface UserProfile {
  name: string;
  favoriteFood: string;
}

export interface SavedRecipe extends Recipe {
  id: string;
  menuName: string;
  rating: number;
  savedAt: number;
}
