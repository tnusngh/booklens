import React, { useState, useRef } from "react";
import Tesseract from "tesseract.js";

function createObjectUrl(file) {
  if (!file) return "";
  return URL.createObjectURL(file);
}

export function BookUpload({ onExtractedText, isLoading }) {
  const [previewUrl, setPreviewUrl] = useState("");
  const [localError, setLocalError] = useState("");
  const [isOcrRunning, setIsOcrRunning] = useState(false);
  const fileInputRef = useRef(null);

  async function handleFileSelected(file) {
    setLocalError("");

    if (!file) {
      setPreviewUrl("");
      return;
    }

    if (!file.type.startsWith("image/")) {
      setLocalError("Please choose an image file (JPEG, PNG, HEIC, etc.).");
      return;
    }

    const url = createObjectUrl(file);
    setPreviewUrl(url);

    setIsOcrRunning(true);
    try {
      const { data } = await Tesseract.recognize(file, "eng", {
        logger: () => {
          // hook for progress; kept empty for a clean UI
        }
      });

      const text = (data.text || "").trim();
      if (!text) {
        setLocalError("We couldn’t read any text from that image. Try a clearer photo.");
        return;
      }

      onExtractedText(text);
    } catch (err) {
      console.error(err);
      setLocalError("OCR failed. Please try a different photo.");
    } finally {
      setIsOcrRunning(false);
    }
  }

  function handleFileChange(event) {
    const file = event.target.files?.[0];
    void handleFileSelected(file);
  }

  function handleDrop(event) {
    event.preventDefault();
    const file = event.dataTransfer.files?.[0];
    void handleFileSelected(file);
  }

  function handleDragOver(event) {
    event.preventDefault();
  }

  function triggerFilePicker() {
    if (fileInputRef.current) {
      fileInputRef.current.click();
    }
  }

  const isBusy = isLoading || isOcrRunning;

  return (
    <section className="card upload-card">
      <div className="card-header">
        <h2>Upload or capture your bookshelf</h2>
        <p>Use your camera or drag an image here. We&apos;ll scan the spines and feed the text to the AI.</p>
      </div>

      <div
        className={`upload-dropzone ${isBusy ? "upload-dropzone--disabled" : ""}`}
        onClick={triggerFilePicker}
        onDrop={handleDrop}
        onDragOver={handleDragOver}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          capture="environment"
          className="upload-input"
          onChange={handleFileChange}
          disabled={isBusy}
        />

        <div className="upload-instructions">
          <span className="upload-icon" aria-hidden="true">
            📚
          </span>
          <p className="upload-title">Drop an image, or tap to browse / capture</p>
          <p className="upload-hint">
            For best results, fill the frame with book spines and avoid strong glare.
          </p>
          {isBusy && <p className="upload-status">Processing... this can take a few seconds.</p>}
        </div>
      </div>

      {previewUrl && (
        <div className="preview-container">
          <p className="preview-label">Preview</p>
          <img className="preview-image" src={previewUrl} alt="Book shelf preview" />
        </div>
      )}

      {localError && <p className="error-text">{localError}</p>}
    </section>
  );
}

