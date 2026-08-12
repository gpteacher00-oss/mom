import React, { useState, useEffect } from "react";
import { AnalysisResult, Recommendation, Ingredient, Recipe, Preferences, SavedRecipe } from "../types";
import { ChevronLeft, Heart, RefreshCw, Loader2, Clock, ChefHat, Camera, Star, Edit2, Save } from "lucide-react";

interface ResultViewProps {
  imagePreview: string;
  result: AnalysisResult;
  onReset: () => void;
  onSaveRecipe: (recipe: SavedRecipe) => void;
  savedRecipes: SavedRecipe[];
  favoriteFood: string;
}

export default function ResultView({ imagePreview, result, onReset, onSaveRecipe, savedRecipes, favoriteFood }: ResultViewProps) {
  const [selectedMenu, setSelectedMenu] = useState<Recommendation | null>(null);
  const [recommendations, setRecommendations] = useState<Recommendation[]>(result.recommendations);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const handleRefreshRecommendations = async () => {
    setIsRefreshing(true);
    try {
      const response = await fetch("/api/recommend-menus", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ingredients: result.ingredients, favoriteFood })
      });
      if (!response.ok) throw new Error();
      const data = await response.json();
      setRecommendations(data.recommendations);
    } catch (error) {
      console.error(error);
      alert("메뉴 추천 중 오류가 발생했습니다.");
    } finally {
      setIsRefreshing(false);
    }
  };

  if (selectedMenu) {
    return (
      <RecipeView 
        menu={selectedMenu}
        ingredients={result.ingredients}
        onBack={() => setSelectedMenu(null)} 
        onReset={onReset}
        onSave={onSaveRecipe}
        savedRecipes={savedRecipes}
      />
    );
  }

  return (
    <div className="flex flex-col items-center w-full max-w-4xl mx-auto space-y-12 mt-8 pb-16">
      
      {/* Ingredients Section */}
      <div className="w-full space-y-6">
        <div className="text-center space-y-2">
          <h2 className="text-3xl font-black text-black" style={{ WebkitTextStroke: "1px black", color: "white" }}>
            분석: 재료를 확인해요
          </h2>
          <p className="text-lg font-medium text-gray-700">냉장고에서 찾은 재료들이에요!</p>
        </div>
        
        <div className="flex flex-col md:flex-row gap-8 items-start">
          <div className="w-full md:w-1/2 aspect-square rounded-3xl border-4 border-black overflow-hidden shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] bg-white">
            <img src={imagePreview} alt="Uploaded Fridge" className="w-full h-full object-cover" />
          </div>
          
          <div className="w-full md:w-1/2 bg-white rounded-3xl border-4 border-black p-6 shadow-[8px_8px_0px_0px_rgba(0,0,0,1)]">
            <h3 className="text-2xl font-bold mb-4 border-b-2 border-dashed border-gray-300 pb-2">인식된 재료 목록</h3>
            {result.ingredients.length > 0 ? (
              <ul className="space-y-3">
                {result.ingredients.map((ing, idx) => (
                  <li key={idx} className="flex justify-between items-center text-lg font-medium p-2 hover:bg-gray-50 rounded-xl">
                    <span className="flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full bg-black"></span>
                      {ing.name}
                    </span>
                    <span className="bg-[#ffea75] px-3 py-1 border-2 border-black rounded-full text-sm font-bold shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]">
                      {ing.amount}
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-center text-gray-500 py-8">재료를 인식하지 못했어요.</p>
            )}
          </div>
        </div>
      </div>

      {/* Recommendations Section */}
      <div className="w-full space-y-6">
        <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
          <div className="text-left space-y-1">
            <h2 className="text-3xl font-black text-black" style={{ WebkitTextStroke: "1px black", color: "white" }}>
              추천: 오늘의 요리 메뉴
            </h2>
            <p className="text-lg font-medium text-gray-700">오늘의 추천 메뉴 3가지!</p>
          </div>
          <button 
            onClick={handleRefreshRecommendations} 
            disabled={isRefreshing} 
            className="flex items-center gap-2 px-5 py-3 border-2 border-black rounded-full font-bold bg-[#ffea75] shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] hover:translate-y-[2px] hover:shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] transition-all disabled:opacity-70 disabled:cursor-not-allowed"
          >
            <RefreshCw className={`w-5 h-5 ${isRefreshing ? 'animate-spin' : ''}`} />
            마음에 드는 메뉴가 없나요?
          </button>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {recommendations.map((rec, idx) => (
            <div 
              key={idx} 
              className={`flex flex-col bg-white rounded-3xl border-4 border-black p-6 shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] transition-transform hover:-translate-y-2 cursor-pointer relative overflow-hidden
                ${idx === 0 ? 'bg-[#ffe6e6]' : idx === 1 ? 'bg-[#e6f2ff]' : 'bg-[#fffbe6]'}`}
              onClick={() => setSelectedMenu(rec)}
            >
              <h3 className="text-xl font-bold text-center mb-2 min-h-[56px] flex items-center justify-center">{rec.name}</h3>
              
              <div className="flex justify-center gap-4 mb-4 text-sm font-bold text-gray-700">
                <span className="flex items-center gap-1 bg-white/50 px-2 py-1 rounded-lg border-2 border-black"><Clock className="w-4 h-4"/> {rec.time || '15분'}</span>
                <span className="flex items-center gap-1 bg-white/50 px-2 py-1 rounded-lg border-2 border-black"><ChefHat className="w-4 h-4"/> {rec.difficulty || '쉬움'}</span>
              </div>

              <p className="text-sm font-medium text-gray-800 mb-6 text-center line-clamp-3 bg-white/40 p-3 rounded-xl border-2 border-black/10">
                {rec.reason}
              </p>
              
              <div className="mt-auto">
                <button 
                  className="w-full py-3 bg-white border-2 border-black rounded-full font-bold shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] hover:bg-gray-50 transition-colors"
                  onClick={(e) => {
                    e.stopPropagation();
                    setSelectedMenu(rec);
                  }}
                >
                  선택하기
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
      
      <button 
        onClick={onReset}
        className="mt-8 underline font-bold text-gray-600 hover:text-black"
      >
        처음으로 돌아가기
      </button>
    </div>
  );
}

function RecipeView({ menu, ingredients, onBack, onReset, onSave, savedRecipes }: { menu: Recommendation, ingredients: Ingredient[], onBack: () => void, onReset: () => void, onSave: (recipe: SavedRecipe) => void, savedRecipes: SavedRecipe[] }) {
  const [preferences, setPreferences] = useState<Preferences>({ salty: 3, sweet: 3, spicy: 3 });
  const [recipe, setRecipe] = useState<Recipe | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [rating, setRating] = useState(5);
  const [isEditing, setIsEditing] = useState(false);
  const [editedSteps, setEditedSteps] = useState<string[]>([]);
  
  const recipeId = menu.name.replace(/\s+/g, '-');
  const isSaved = savedRecipes.some(r => r.id === recipeId);

  const fetchRecipe = async (prefs: Preferences) => {
    setIsLoading(true);
    try {
      const response = await fetch("/api/generate-recipe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ menuName: menu.name, ingredients, preferences: prefs })
      });
      if (!response.ok) throw new Error();
      const data = await response.json();
      setRecipe(data);
      setEditedSteps(data.steps);
    } catch (e) {
      console.error(e);
      alert("레시피 생성 중 오류가 발생했습니다.");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchRecipe(preferences);
  }, []); 

  const handleApplyPreferences = () => {
    fetchRecipe(preferences);
  };

  const handleSave = () => {
    if (!recipe) return;
    onSave({
      ...recipe,
      steps: editedSteps,
      id: recipeId,
      menuName: menu.name,
      rating,
      savedAt: Date.now()
    });
  };

  const handleStepChange = (index: number, value: string) => {
    const newSteps = [...editedSteps];
    newSteps[index] = value;
    setEditedSteps(newSteps);
  };

  return (
    <div className="flex flex-col items-center w-full max-w-4xl mx-auto space-y-8 mt-8 pb-16">
      <div className="w-full flex justify-between items-center mb-4">
        <button 
          onClick={onBack}
          className="flex items-center gap-2 font-bold px-4 py-2 border-2 border-black rounded-full bg-white shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] hover:translate-y-[1px] hover:shadow-[1px_1px_0px_0px_rgba(0,0,0,1)] transition-all"
        >
          <ChevronLeft className="w-5 h-5" />
          뒤로 가기
        </button>
        <button 
          onClick={onReset}
          className="font-bold underline text-gray-600 hover:text-black"
        >
          처음으로
        </button>
      </div>

      <div className="w-full flex flex-col md:flex-row justify-between items-end gap-6 bg-white p-6 rounded-3xl border-4 border-black shadow-[8px_8px_0px_0px_rgba(0,0,0,1)]">
        <div className="space-y-2 text-left w-full md:w-auto">
          <h2 className="text-3xl md:text-4xl font-black text-black" style={{ WebkitTextStroke: "1px black", color: "white" }}>
            {menu.name}
          </h2>
          <div className="flex gap-4 font-bold text-gray-700">
             {recipe ? (
                <>
                  <span className="flex items-center gap-1"><Clock className="w-5 h-5"/> 조리시간: {recipe.time}</span>
                  <span className="flex items-center gap-1"><ChefHat className="w-5 h-5"/> 난이도: {recipe.difficulty}</span>
                </>
             ) : (
                <span className="flex items-center gap-2 text-gray-400">레시피를 불러오는 중입니다...</span>
             )}
          </div>
        </div>
        
        <div className="w-full md:w-auto flex flex-col gap-2 bg-[#fdf3e1] p-4 rounded-2xl border-2 border-black">
          <span className="font-bold text-sm">조미료 양 선택 (1~5)</span>
          <div className="flex flex-wrap items-center gap-4">
            <div className="flex items-center gap-2">
              <span className="font-bold text-sm bg-white border-2 border-black px-2 py-1 rounded-lg">염도</span>
              <select value={preferences.salty} onChange={e => setPreferences({...preferences, salty: Number(e.target.value)})} className="bg-white border-2 border-black rounded-lg px-2 py-1 font-bold outline-none cursor-pointer">
                {[1,2,3,4,5].map(v => <option key={v} value={v}>{v}</option>)}
              </select>
            </div>
            <div className="flex items-center gap-2">
              <span className="font-bold text-sm bg-white border-2 border-black px-2 py-1 rounded-lg">당도</span>
              <select value={preferences.sweet} onChange={e => setPreferences({...preferences, sweet: Number(e.target.value)})} className="bg-white border-2 border-black rounded-lg px-2 py-1 font-bold outline-none cursor-pointer">
                {[1,2,3,4,5].map(v => <option key={v} value={v}>{v}</option>)}
              </select>
            </div>
            <div className="flex items-center gap-2">
              <span className="font-bold text-sm bg-white border-2 border-black px-2 py-1 rounded-lg">매운정도</span>
              <select value={preferences.spicy} onChange={e => setPreferences({...preferences, spicy: Number(e.target.value)})} className="bg-white border-2 border-black rounded-lg px-2 py-1 font-bold outline-none cursor-pointer">
                {[1,2,3,4,5].map(v => <option key={v} value={v}>{v}</option>)}
              </select>
            </div>
            <button 
              onClick={handleApplyPreferences} 
              disabled={isLoading} 
              className="ml-auto px-4 py-2 bg-black text-white rounded-full font-bold hover:bg-gray-800 transition-colors disabled:opacity-50 flex items-center gap-2"
            >
              {isLoading && <Loader2 className="w-4 h-4 animate-spin" />}
              {isLoading ? "적용 중" : "적용하기"}
            </button>
          </div>
        </div>
      </div>

      {isLoading && !recipe ? (
        <div className="flex flex-col items-center justify-center w-full py-20 gap-4">
          <Loader2 className="w-12 h-12 animate-spin text-gray-400" />
          <p className="font-bold text-lg text-gray-500">레시피를 준비하고 있어요...</p>
        </div>
      ) : recipe ? (
        <div className="w-full bg-white rounded-3xl border-4 border-black p-6 md:p-10 shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] space-y-10 relative overflow-hidden">
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 relative z-10">
            {/* Main Ingredients */}
            <div className="space-y-4">
              <h3 className="text-xl font-bold border-b-4 border-[#ffea75] inline-block pb-1">준비된 재료</h3>
              <ul className="space-y-2">
                {recipe.ingredients.map((ing, idx) => (
                  <li key={idx} className="flex justify-between items-center bg-gray-50 px-4 py-2 rounded-xl border-2 border-black/10">
                    <span className="font-bold">{ing.name}</span>
                    <span className="text-sm font-bold bg-white px-2 py-1 rounded-lg border-2 border-black">{ing.amount}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Missing Ingredients & Seasonings */}
            <div className="space-y-8">
              <div className="space-y-4">
                <h3 className="text-xl font-bold border-b-4 border-red-300 inline-block pb-1">🛒 더 필요한 재료</h3>
                <div className="flex flex-wrap gap-2">
                  {recipe.missingIngredients.length > 0 ? (
                    recipe.missingIngredients.map((ing, idx) => (
                      <span key={idx} className="bg-red-100 px-3 py-1.5 border-2 border-black rounded-full text-sm font-bold shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]">
                        {ing.name}
                      </span>
                    ))
                  ) : (
                    <span className="text-gray-500 font-medium">추가 재료가 필요 없어요! 완벽합니다.</span>
                  )}
                </div>
              </div>

              <div className="space-y-4">
                <h3 className="text-xl font-bold border-b-4 border-[#b2e59e] inline-block pb-1">조미료</h3>
                <ul className="space-y-2">
                  {recipe.seasonings?.map((ing, idx) => (
                    <li key={idx} className="flex justify-between items-center text-sm font-bold">
                      <span className="flex items-center gap-2">
                        <span className="w-1.5 h-1.5 rounded-full bg-black"></span>
                        {ing.name}
                      </span>
                      <span>{ing.amount}</span>
                    </li>
                  ))}
                  {(!recipe.seasonings || recipe.seasonings.length === 0) && (
                    <span className="text-gray-500 text-sm font-medium">필요한 조미료가 없습니다.</span>
                  )}
                </ul>
              </div>
            </div>
          </div>

          {/* Recipe Steps */}
          <div className="space-y-6 relative z-10 pt-4 border-t-2 border-dashed border-gray-300">
            <div className="flex justify-between items-center mb-2">
              <h3 className="text-2xl font-bold inline-block">만드는 법</h3>
              <button 
                onClick={() => setIsEditing(!isEditing)} 
                className="flex items-center gap-1 text-sm font-bold bg-gray-100 px-3 py-1.5 rounded-full border-2 border-black hover:bg-gray-200 transition-colors"
              >
                {isEditing ? <><Save className="w-4 h-4"/> 완료</> : <><Edit2 className="w-4 h-4"/> 레시피 수정</>}
              </button>
            </div>
            <ol className="space-y-6">
              {editedSteps.map((step, idx) => (
                <li key={idx} className="flex flex-col sm:flex-row gap-4 items-start sm:items-center bg-[#fdf3e1]/50 p-4 rounded-2xl border-2 border-black/10">
                  <span className="flex-shrink-0 w-8 h-8 rounded-full bg-black text-white font-bold flex items-center justify-center shadow-[2px_2px_0px_0px_rgba(255,234,117,1)]">
                    {idx + 1}
                  </span>
                  {isEditing ? (
                    <textarea 
                      value={step}
                      onChange={(e) => handleStepChange(idx, e.target.value)}
                      className="text-lg font-medium flex-1 bg-white border-2 border-black rounded-xl p-2 w-full focus:outline-none focus:ring-2 focus:ring-[#ffea75]"
                      rows={2}
                    />
                  ) : (
                    <p className="text-lg font-medium flex-1">{step}</p>
                  )}
                  {!isEditing && (
                    <button className="flex-shrink-0 flex items-center gap-2 px-3 py-1.5 border-2 border-black rounded-full bg-white font-bold text-sm shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] hover:bg-gray-50">
                      <Camera className="w-4 h-4" />
                      사진 추가
                    </button>
                  )}
                </li>
              ))}
            </ol>
          </div>

          <div className="flex flex-col md:flex-row justify-between items-center pt-8 border-t-4 border-black/10 gap-6">
            <div className="flex items-center gap-4">
              <span className="font-bold text-lg">이 레시피 만족도는요?</span>
              <div className="flex gap-1">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button key={star} onClick={() => setRating(star)} className="focus:outline-none transition-transform hover:scale-110">
                    <Star className={`w-8 h-8 ${star <= rating ? 'fill-[#ffbb00] text-[#ffbb00]' : 'text-gray-300'}`} />
                  </button>
                ))}
              </div>
            </div>
            
            <button 
              onClick={handleSave}
              disabled={isSaved}
              className={`flex items-center gap-2 font-bold px-8 py-4 border-4 border-black rounded-full shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] transition-all text-xl
                ${isSaved ? 'bg-gray-200 text-gray-500 cursor-not-allowed translate-y-[2px] shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]' : 'bg-[#ffea75] hover:bg-[#ffe142] hover:translate-y-[2px] hover:shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]'}`}
            >
               <Heart className={`w-6 h-6 ${isSaved ? 'fill-gray-400 text-gray-400' : 'text-red-500 fill-red-500'}`} />
               {isSaved ? "저장됨" : "레시피 저장하기"}
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
