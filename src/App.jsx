import React, { useState } from "react";
import { BookUpload } from "./components/BookUpload.jsx";
import { Recommendations } from "./components/Recommendations.jsx";

export default function App() {
  const [isLoading, setIsLoading] = useState(false);
  const [ocrText, setOcrText] = useState("");
  const [recommendations, setRecommendations] = useState([]);
  const [error, setError] = useState("");

  async function handleRecommend(text) {
    setError("");
    setIsLoading(true);
    setRecommendations([]);
    setOcrText(text);

    try {
      const response = await fetch("/api/recommend", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ocrText: text })
      });

      if (!response.ok) {
        const payload = await response.json().catch(() => ({}));
        throw new Error(payload.message || `Request failed with ${response.status}`);
      }

      const payload = await response.json();
      setRecommendations(payload.recommendations || []);
    } catch (err) {
      console.error(err);
      setError(err.message || "Something went wrong while fetching recommendations.");
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="app-root">
      <header className="app-header">
        <div>
          <h1 className="app-title">BookLens AI</h1>
          <p className="app-subtitle">
            Snap a photo of your bookshelf and let AI surface new reads inspired by what you love.
          </p>
        </div>
      </header>

      <main className="app-main">
        <BookUpload onExtractedText={handleRecommend} isLoading={isLoading} />
        <Recommendations
          ocrText={ocrText}
          recommendations={recommendations}
          isLoading={isLoading}
          error={error}
        />
      </main>

      <footer className="app-footer">
        <span>BookLens AI · Built for Vercel · Uses browser OCR + OpenAI recommendations</span>
      </footer>
    </div>
  );
}

