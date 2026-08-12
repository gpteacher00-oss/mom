import React, { useState, useEffect } from "react";
import UploadView from "./components/UploadView";
import ResultView from "./components/ResultView";
import ProfileView from "./components/ProfileView";
import SavedRecipesView from "./components/SavedRecipesView";
import { AnalysisResult, UserProfile, SavedRecipe } from "./types";
import { User, BookHeart } from "lucide-react";

export default function App() {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [savedRecipes, setSavedRecipes] = useState<SavedRecipe[]>([]);
  const [currentView, setCurrentView] = useState<'profile' | 'home' | 'saved'>('profile');
  
  const [isLoading, setIsLoading] = useState(false);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [result, setResult] = useState<AnalysisResult | null>(null);

  useEffect(() => {
    const p = localStorage.getItem('userProfile');
    if (p) {
      setProfile(JSON.parse(p));
      setCurrentView('home');
    }
    const s = localStorage.getItem('savedRecipes');
    if (s) {
      setSavedRecipes(JSON.parse(s));
    }
  }, []);

  const handleSaveProfile = (p: UserProfile) => {
    setProfile(p);
    localStorage.setItem('userProfile', JSON.stringify(p));
    setCurrentView('home');
  };

  const handleSaveRecipe = (recipe: SavedRecipe) => {
    if (savedRecipes.some(r => r.id === recipe.id)) return;
    const newSaved = [recipe, ...savedRecipes];
    setSavedRecipes(newSaved);
    localStorage.setItem('savedRecipes', JSON.stringify(newSaved));
  };
  
  const handleRemoveRecipe = (id: string) => {
    const newSaved = savedRecipes.filter(r => r.id !== id);
    setSavedRecipes(newSaved);
    localStorage.setItem('savedRecipes', JSON.stringify(newSaved));
  };

  const handleAnalyze = async (file: File) => {
    setIsLoading(true);
    try {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      
      reader.onloadend = async () => {
        const base64data = reader.result as string;
        setImagePreview(base64data);
        
        try {
          const response = await fetch("/api/analyze-fridge", {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({ imageBase64: base64data }),
          });
          
          if (!response.ok) {
            throw new Error("Failed to analyze image");
          }
          
          const data: AnalysisResult = await response.json();
          setResult(data);
        } catch (error) {
          console.error(error);
          alert("이미지 분석 중 오류가 발생했습니다. 다시 시도해주세요.");
        } finally {
          setIsLoading(false);
        }
      };
    } catch (error) {
      console.error(error);
      setIsLoading(false);
      alert("파일을 읽는 중 오류가 발생했습니다.");
    }
  };

  const handleReset = () => {
    setImagePreview(null);
    setResult(null);
  };

  return (
    <div className="min-h-screen bg-[#fdf3e1] font-sans text-black selection:bg-[#ffea75]">
      {/* Header */}
      <header className="w-full flex justify-between items-center p-6 bg-transparent">
        <button 
          onClick={() => {
            if (profile) setCurrentView('home');
            handleReset();
          }} 
          className="p-2 border-2 border-transparent hover:border-black rounded-lg transition-all"
        >
          <div className="w-6 h-0.5 bg-black mb-1.5"></div>
          <div className="w-6 h-0.5 bg-black mb-1.5"></div>
          <div className="w-6 h-0.5 bg-black"></div>
        </button>
        <div 
          onClick={() => {
            if (profile) setCurrentView('home');
            handleReset();
          }}
          className="font-black text-xl tracking-wider uppercase cursor-pointer hover:text-gray-700"
        >
          JOGUMAN
        </div>
        <div className="flex gap-4">
          {profile && (
            <>
              <button 
                onClick={() => setCurrentView('saved')}
                className="flex items-center gap-1 font-bold text-sm hover:text-gray-700 transition-colors"
              >
                <BookHeart className="w-6 h-6" />
                <span className="hidden md:inline">저장된 레시피</span>
              </button>
              <div 
                className="w-10 h-10 rounded-full border-2 border-black flex items-center justify-center font-bold text-lg bg-white shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] cursor-pointer hover:bg-gray-100 transition-colors"
                title={`${profile.name}님의 프로필`}
              >
                <User className="w-5 h-5" />
              </div>
            </>
          )}
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8">
        {currentView === 'profile' && (
          <ProfileView onSave={handleSaveProfile} />
        )}
        
        {currentView === 'home' && !result && (
          <UploadView onAnalyze={handleAnalyze} isLoading={isLoading} />
        )}
        
        {currentView === 'home' && result && imagePreview && profile && (
          <ResultView 
            imagePreview={imagePreview} 
            result={result} 
            onReset={handleReset} 
            onSaveRecipe={handleSaveRecipe}
            savedRecipes={savedRecipes}
            favoriteFood={profile.favoriteFood}
          />
        )}

        {currentView === 'saved' && profile && (
          <SavedRecipesView 
            profile={profile} 
            recipes={savedRecipes}
            onBack={() => setCurrentView('home')}
            onRemove={handleRemoveRecipe}
          />
        )}
      </main>

      {/* Footer */}
      <footer className="mt-auto w-full p-6 border-t-4 border-black bg-[#d9c7a5] flex flex-col md:flex-row justify-between items-center gap-4">
        <div className="flex flex-col text-sm font-medium">
          <p className="font-bold mb-1">엄마, 제가 도와줄게요! 팀</p>
          <p>AI-powered refrigerator ingredient analysis and recipe recommendation service for families.</p>
        </div>
        <button className="px-6 py-2 border-2 border-black rounded-full font-bold bg-white shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] hover:translate-y-[1px] hover:shadow-[1px_1px_0px_0px_rgba(0,0,0,1)] transition-all">
          ABOUT US ↗
        </button>
      </footer>
    </div>
  );
}
