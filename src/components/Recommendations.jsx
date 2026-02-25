import React from "react";

export function Recommendations({ ocrText, recommendations, isLoading, error }) {
  return (
    <section className="card recommendations-card">
      <div className="card-header">
        <h2>AI recommendations</h2>
        <p>
          We analyze the extracted titles and themes, then ask OpenAI for thoughtful next reads you might enjoy.
        </p>
      </div>

      {error && <p className="error-text">{error}</p>}

      {isLoading && !error && (
        <div className="skeleton-list">
          <div className="skeleton-row" />
          <div className="skeleton-row" />
          <div className="skeleton-row" />
        </div>
      )}

      {!isLoading && recommendations.length === 0 && !error && (
        <p className="empty-state">
          Capture a photo of your shelf to see personalized recommendations here.
        </p>
      )}

      {!isLoading && recommendations.length > 0 && (
        <ul className="recommendations-list">
          {recommendations.map((rec, idx) => (
            <li key={idx} className="recommendation-item">
              <div className="recommendation-main">
                <span className="recommendation-rank">#{idx + 1}</span>
                <div>
                  <p className="recommendation-title">{rec.title}</p>
                  {rec.author && <p className="recommendation-author">{rec.author}</p>}
                </div>
              </div>
              {rec.reason && <p className="recommendation-reason">{rec.reason}</p>}
            </li>
          ))}
        </ul>
      )}

      {ocrText && (
        <details className="ocr-details">
          <summary>View extracted text</summary>
          <pre className="ocr-text">{ocrText}</pre>
        </details>
      )}
    </section>
  );
}

