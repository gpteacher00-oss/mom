import { Upload, Camera } from "lucide-react";
import React, { useRef, useState } from "react";

interface UploadViewProps {
  onAnalyze: (file: File) => void;
  isLoading: boolean;
}

export default function UploadView({ onAnalyze, isLoading }: UploadViewProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [error, setError] = useState<string>("");

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/jpeg") && !file.type.startsWith("image/png")) {
      setError("jpg이나 png파일로 올려주세요");
      return;
    }

    setError("");
    onAnalyze(file);
  };

  const handleUploadClick = () => {
    if (isLoading) return;
    fileInputRef.current?.click();
  };

  return (
    <div className="flex flex-col items-center w-full max-w-2xl mx-auto space-y-8 mt-12">
      <div className="text-center space-y-4">
        <h1 className="text-4xl md:text-5xl font-black text-black tracking-tight" style={{ WebkitTextStroke: "1px black" }}>
          엄마, 제가 도와줄게요!
        </h1>
        <p className="text-lg font-medium text-gray-700">
          냉장고를 클릭해서 시작해요!
        </p>
      </div>

      <div className="relative w-full aspect-square md:aspect-video rounded-3xl border-4 border-black bg-white shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] overflow-hidden flex flex-col items-center justify-center p-8">
        <div className="text-center space-y-6 flex flex-col items-center">
          <p className="text-xl font-bold text-gray-700">
            냉장고 안의 재료들을 사진으로 찍어 올려주세요.
          </p>
          
          <input
            type="file"
            accept="image/jpeg, image/png"
            className="hidden"
            ref={fileInputRef}
            onChange={handleFileChange}
          />
          
          <div className="flex flex-col sm:flex-row gap-4">
            <button
              onClick={handleUploadClick}
              disabled={isLoading}
              className="flex items-center gap-2 px-6 py-4 bg-[#b2e59e] border-2 border-black rounded-full font-bold text-lg shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] hover:translate-y-1 hover:shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Upload className="w-6 h-6" />
              {isLoading ? "분석 중..." : "냉장고 사진 업로드"}
            </button>
            <button
              disabled={true}
              className="flex items-center gap-2 px-6 py-4 bg-[#a9c9ee] border-2 border-black rounded-full font-bold text-lg shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] opacity-50 cursor-not-allowed"
            >
              <Camera className="w-6 h-6" />
              실시간 카메라 연결
            </button>
          </div>
          
          {error && <p className="text-red-500 font-bold mt-4">{error}</p>}
        </div>
      </div>
    </div>
  );
}
