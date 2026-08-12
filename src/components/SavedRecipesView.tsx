import React, { useState } from "react";
import { SavedRecipe, UserProfile } from "../types";
import { ChevronLeft, Star, Clock, ChefHat, Trash2, Camera } from "lucide-react";

interface SavedRecipesViewProps {
  profile: UserProfile;
  recipes: SavedRecipe[];
  onBack: () => void;
  onRemove: (id: string) => void;
}

export default function SavedRecipesView({ profile, recipes, onBack, onRemove }: SavedRecipesViewProps) {
  const [selectedRecipe, setSelectedRecipe] = useState<SavedRecipe | null>(null);

  if (selectedRecipe) {
    return (
      <SavedRecipeDetail 
        recipe={selectedRecipe} 
        onBack={() => setSelectedRecipe(null)} 
        onRemove={() => {
          onRemove(selectedRecipe.id);
          setSelectedRecipe(null);
        }}
      />
    );
  }

  return (
    <div className="flex flex-col items-center w-full max-w-4xl mx-auto space-y-8 mt-8 pb-16">
      <div className="w-full flex justify-between items-center mb-4">
        <button 
          onClick={onBack}
          className="flex items-center gap-2 font-bold px-4 py-2 border-2 border-black rounded-full bg-white shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] hover:translate-y-[1px] hover:shadow-[1px_1px_0px_0px_rgba(0,0,0,1)] transition-all"
        >
          <ChevronLeft className="w-5 h-5" />
          홈으로 가기
        </button>
      </div>

      <div className="text-center space-y-4">
        <h1 className="text-4xl md:text-5xl font-black text-black tracking-tight" style={{ WebkitTextStroke: "1px black", color: "white" }}>
          ⭐ {profile.name}님의 레시피북
        </h1>
        <p className="text-lg font-medium text-gray-700">
          마음에 들어 저장한 레시피들을 확인하세요.
        </p>
      </div>

      <div className="w-full grid grid-cols-1 md:grid-cols-2 gap-6">
        {recipes.length === 0 ? (
          <div className="col-span-1 md:col-span-2 bg-white rounded-3xl border-4 border-black p-10 text-center shadow-[8px_8px_0px_0px_rgba(0,0,0,1)]">
            <p className="text-xl font-bold text-gray-500">아직 저장한 레시피가 없습니다.</p>
            <p className="text-gray-400 mt-2">새로운 요리를 분석하고 마음에 드는 레시피를 저장해보세요!</p>
          </div>
        ) : (
          recipes.map(recipe => (
            <div 
              key={recipe.id}
              className="bg-white rounded-3xl border-4 border-black p-6 shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] flex flex-col transition-transform hover:-translate-y-2 cursor-pointer group"
              onClick={() => setSelectedRecipe(recipe)}
            >
              <div className="flex justify-between items-start mb-4">
                <h3 className="text-2xl font-bold">{recipe.menuName}</h3>
                <button 
                  onClick={(e) => { e.stopPropagation(); onRemove(recipe.id); }}
                  className="p-2 border-2 border-transparent hover:border-red-500 rounded-full text-gray-400 hover:text-red-500 hover:bg-red-50 transition-colors"
                  title="삭제하기"
                >
                  <Trash2 className="w-5 h-5" />
                </button>
              </div>
              
              <div className="flex gap-4 mb-6 text-sm font-bold text-gray-700">
                <span className="flex items-center gap-1 bg-gray-100 px-2 py-1 rounded-lg border-2 border-black/10"><Clock className="w-4 h-4"/> {recipe.time}</span>
                <span className="flex items-center gap-1 bg-gray-100 px-2 py-1 rounded-lg border-2 border-black/10"><ChefHat className="w-4 h-4"/> {recipe.difficulty}</span>
              </div>
              
              <div className="mt-auto flex justify-between items-center border-t-2 border-dashed border-gray-300 pt-4">
                <span className="font-bold flex items-center gap-1 text-[#ffbb00]">
                  만족도: {Array.from({ length: recipe.rating }).map((_, i) => (
                    <Star key={i} className="w-5 h-5 fill-current" />
                  ))}
                  {Array.from({ length: 5 - recipe.rating }).map((_, i) => (
                    <Star key={i} className="w-5 h-5 text-gray-300" />
                  ))}
                </span>
                <span className="text-sm font-bold text-gray-400">
                  {new Date(recipe.savedAt).toLocaleDateString()}
                </span>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

function SavedRecipeDetail({ recipe, onBack, onRemove }: { recipe: SavedRecipe, onBack: () => void, onRemove: () => void }) {
  return (
    <div className="flex flex-col items-center w-full max-w-4xl mx-auto space-y-8 mt-8 pb-16">
      <div className="w-full flex justify-between items-center mb-4">
        <button 
          onClick={onBack}
          className="flex items-center gap-2 font-bold px-4 py-2 border-2 border-black rounded-full bg-white shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] hover:translate-y-[1px] hover:shadow-[1px_1px_0px_0px_rgba(0,0,0,1)] transition-all"
        >
          <ChevronLeft className="w-5 h-5" />
          목록으로
        </button>
        <button 
          onClick={onRemove}
          className="flex items-center gap-2 font-bold px-4 py-2 border-2 border-red-500 text-red-500 rounded-full bg-white shadow-[2px_2px_0px_0px_rgba(239,68,68,1)] hover:translate-y-[1px] hover:shadow-[1px_1px_0px_0px_rgba(239,68,68,1)] transition-all"
        >
          <Trash2 className="w-4 h-4" />
          삭제하기
        </button>
      </div>

      <div className="w-full flex flex-col md:flex-row justify-between items-end gap-6 bg-white p-6 rounded-3xl border-4 border-black shadow-[8px_8px_0px_0px_rgba(0,0,0,1)]">
        <div className="space-y-2 text-left w-full md:w-auto">
          <h2 className="text-3xl md:text-4xl font-black text-black flex items-center gap-2">
             ⭐ {recipe.menuName}
          </h2>
          <div className="flex gap-4 font-bold text-gray-700 mt-2">
            <span className="flex items-center gap-1"><Clock className="w-5 h-5"/> 조리시간: {recipe.time}</span>
            <span className="flex items-center gap-1"><ChefHat className="w-5 h-5"/> 난이도: {recipe.difficulty}</span>
          </div>
        </div>
        
        <div className="w-full md:w-auto bg-[#fffbe6] p-4 rounded-2xl border-2 border-black">
          <span className="font-bold text-sm block mb-1">나의 만족도</span>
          <div className="flex items-center gap-1 text-[#ffbb00]">
            {Array.from({ length: recipe.rating }).map((_, i) => (
              <Star key={i} className="w-6 h-6 fill-current" />
            ))}
            {Array.from({ length: 5 - recipe.rating }).map((_, i) => (
              <Star key={i} className="w-6 h-6 text-gray-300" />
            ))}
          </div>
        </div>
      </div>

      <div className="w-full bg-white rounded-3xl border-4 border-black p-6 md:p-10 shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] space-y-10 relative overflow-hidden">
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 relative z-10">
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

          <div className="space-y-8">
            <div className="space-y-4">
              <h3 className="text-xl font-bold border-b-4 border-red-300 inline-block pb-1">🛒 추가로 필요했던 재료</h3>
              <div className="flex flex-wrap gap-2">
                {recipe.missingIngredients.length > 0 ? (
                  recipe.missingIngredients.map((ing, idx) => (
                    <span key={idx} className="bg-red-100 px-3 py-1.5 border-2 border-black rounded-full text-sm font-bold shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]">
                      {ing.name}
                    </span>
                  ))
                ) : (
                  <span className="text-gray-500 font-medium">없음</span>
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
              </ul>
            </div>
          </div>
        </div>

        <div className="space-y-6 relative z-10 pt-4 border-t-2 border-dashed border-gray-300">
          <h3 className="text-2xl font-bold inline-block mb-2">만드는 법</h3>
          <ol className="space-y-6">
            {recipe.steps.map((step, idx) => (
              <li key={idx} className="flex flex-col sm:flex-row gap-4 items-start sm:items-center bg-[#fdf3e1]/50 p-4 rounded-2xl border-2 border-black/10">
                <span className="flex-shrink-0 w-8 h-8 rounded-full bg-black text-white font-bold flex items-center justify-center shadow-[2px_2px_0px_0px_rgba(255,234,117,1)]">
                  {idx + 1}
                </span>
                <p className="text-lg font-medium flex-1">{step}</p>
                <button className="flex-shrink-0 flex items-center gap-2 px-3 py-1.5 border-2 border-black rounded-full bg-white font-bold text-sm shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] hover:bg-gray-50">
                  <Camera className="w-4 h-4" />
                  사진 추가
                </button>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </div>
  );
}
