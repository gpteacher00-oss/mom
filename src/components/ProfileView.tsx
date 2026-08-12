import React, { useState } from "react";
import { UserProfile } from "../types";
import { Loader2, ChefHat } from "lucide-react";

interface ProfileViewProps {
  onSave: (profile: UserProfile) => void;
}

export default function ProfileView({ onSave }: ProfileViewProps) {
  const [name, setName] = useState("");
  const [favoriteFood, setFavoriteFood] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError("이름을 입력해주세요.");
      return;
    }

    setIsLoading(true);
    setError("");

    try {
      const response = await fetch("/api/check-profanity", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: name }),
      });
      
      const data = await response.json();
      
      if (!data.isClean) {
        setError(data.reason || "사용할 수 없는 이름입니다.");
        setIsLoading(false);
        return;
      }

      onSave({
        name: name.trim(),
        favoriteFood: favoriteFood.trim() || "없음",
      });
    } catch (err) {
      console.error(err);
      setError("이름 확인 중 오류가 발생했습니다.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-[70vh] w-full max-w-md mx-auto space-y-8">
      <div className="text-center space-y-4">
        <h1 className="text-4xl md:text-5xl font-black text-black tracking-tight" style={{ WebkitTextStroke: "1px black", color: "white" }}>
          프로필 만들기
        </h1>
        <p className="text-lg font-medium text-gray-700">
          앱을 시작하기 전에 나만의 프로필을 만들어주세요!
        </p>
      </div>

      <div className="w-full bg-white rounded-3xl border-4 border-black p-8 shadow-[8px_8px_0px_0px_rgba(0,0,0,1)]">
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-2">
            <label className="block text-lg font-bold text-black">내 이름(별명):</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="별명을 입력하세요"
              className="w-full px-4 py-3 border-2 border-black rounded-xl font-bold text-lg focus:outline-none focus:ring-4 focus:ring-[#ffea75] transition-all bg-gray-50"
              maxLength={15}
            />
            {error && <p className="text-red-500 font-bold text-sm mt-1">{error}</p>}
          </div>

          <div className="space-y-2">
            <label className="block text-lg font-bold text-black flex items-center gap-2">
              <ChefHat className="w-5 h-5"/> 좋아하는 음식 (선택):
            </label>
            <input
              type="text"
              value={favoriteFood}
              onChange={(e) => setFavoriteFood(e.target.value)}
              placeholder="예: 제육볶음, 파스타 (없으면 비워두세요)"
              className="w-full px-4 py-3 border-2 border-black rounded-xl font-bold text-lg focus:outline-none focus:ring-4 focus:ring-[#b2e59e] transition-all bg-gray-50"
              maxLength={20}
            />
          </div>

          <div className="pt-4 border-t-2 border-dashed border-gray-300">
            <h3 className="font-bold mb-2">💡 사용법:</h3>
            <ul className="text-sm font-medium text-gray-700 space-y-1 list-disc list-inside">
              <li>냉장고 사진을 업로드하면 AI가 재료를 분석합니다.</li>
              <li>분석된 재료를 기반으로 계절에 맞는 메뉴를 추천받으세요.</li>
              <li>마음에 드는 레시피를 저장하고 나중에 다시 확인해보세요!</li>
            </ul>
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full py-4 bg-[#b2e59e] border-2 border-black rounded-full font-bold text-xl shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] hover:translate-y-[2px] hover:shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] transition-all flex justify-center items-center gap-2 disabled:opacity-50"
          >
            {isLoading && <Loader2 className="w-6 h-6 animate-spin" />}
            시작하기
          </button>
        </form>
      </div>
    </div>
  );
}
