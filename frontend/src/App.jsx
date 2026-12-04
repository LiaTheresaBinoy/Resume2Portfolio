
import { useRef, useState } from "react";
import Editor from "@monaco-editor/react";
import "./App.css";

function App() {
  const [file, setFile] = useState(null);
  const [portfolio, setPortfolio] = useState("");
  const [loading, setLoading] = useState(false);
  const [loadingAction, setLoadingAction] = useState("");
  const [instruction, setInstruction] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [showEditor, setShowEditor] = useState(false);
  const [isDragging, setIsDragging] = useState(false);

  const fileInputRef = useRef(null);

  // Format file size into KB or MB
  function formatFileSize(bytes) {
    if (bytes < 1024 * 1024) {
      return `${(bytes / 1024).toFixed(1)} KB`;
    }

    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  }

  // Validate and select the uploaded PDF
  function handleFileSelection(selectedFile) {
    setError("");
    setSuccess("");

    if (!selectedFile) return;

    if (
      selectedFile.type !== "application/pdf" &&
      !selectedFile.name.toLowerCase().endsWith(".pdf")
    ) {
      setError("Please upload a PDF file only.");
      return;
    }

    if (selectedFile.size > 10 * 1024 * 1024) {
      setError("File size must be less than 10 MB.");
      return;
    }

    setFile(selectedFile);
  }

  // Generate portfolio using FastAPI
  async function generatePortfolio() {
    if (!file || loading) return;

    setLoading(true);
    setLoadingAction("generate");
    setError("");
    setSuccess("");

    const formData = new FormData();
    formData.append("file", file);

    try {
      const response = await fetch(
        "http://localhost:8000/generate",
        {
          method: "POST",
          body: formData,
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.detail || "Portfolio generation failed."
        );
      }

      if (!data.portfolio) {
        throw new Error("The server returned an empty portfolio.");
      }

      setPortfolio(data.portfolio);
      setInstruction("");
      setShowEditor(false);
      setSuccess("Your portfolio was generated successfully!");
    } catch (err) {
      console.error("Generation error:", err);
      setError(
        err.message ||
          "Unable to connect to the server. Please try again."
      );
    } finally {
      setLoading(false);
      setLoadingAction("");
    }
  }

  // Modify the existing portfolio using AI
  async function modifyPortfolio() {
    if (!portfolio || !instruction.trim() || loading) return;

    setLoading(true);
    setLoadingAction("modify");
    setError("");
    setSuccess("");

    try {
      const response = await fetch(
        "http://localhost:8000/modify",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            html: portfolio,
            instruction: instruction.trim(),
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.detail || "Portfolio modification failed."
        );
      }

      if (!data.html) {
        throw new Error("The server returned empty HTML.");
      }

      setPortfolio(data.html);
      setInstruction("");
      setSuccess("Your portfolio has been updated!");
    } catch (err) {
      console.error("Modification error:", err);
      setError(
        err.message ||
          "Unable to modify the portfolio. Please try again."
      );
    } finally {
      setLoading(false);
      setLoadingAction("");
    }
  }

  // Download the latest portfolio HTML
  function downloadPortfolio() {
    if (!portfolio) return;

    const blob = new Blob([portfolio], {
      type: "text/html;charset=utf-8",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "portfolio.html";

    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    setTimeout(() => URL.revokeObjectURL(url), 1000);

    setSuccess("Your portfolio HTML has been downloaded!");
  }

  // Reset the application
  function resetApp() {
    setFile(null);
    setPortfolio("");
    setInstruction("");
    setError("");
    setSuccess("");
    setShowEditor(false);

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  }

  // Handle files dragged into the upload area
  function handleDrop(event) {
    event.preventDefault();
    setIsDragging(false);

    if (loading) return;

    const droppedFile = event.dataTransfer.files[0];
    handleFileSelection(droppedFile);
  }

  return (
    <div className="app">

      {/* HEADER */}
      <header className="navbar">
        <div className="brand">
          <div className="brand-icon">R</div>
          <span>Resume2Portfolio</span>
        </div>

        <span className="navbar-tag">
          AI-powered portfolio builder
        </span>
      </header>

      <main className="main-container">

        {/* HERO SECTION */}
        <section className="hero">
          <div className="hero-badge">
            ✦ YOUR RESUME, REIMAGINED
          </div>

          <h1>
            Turn your resume into a
            <span> stunning portfolio.</span>
          </h1>

          <p>
            Upload your resume and let AI transform your
            experience, skills, and projects into a personal
            website you can share with the world.
          </p>
        </section>

        {/* UPLOAD SECTION */}
        {!portfolio && (
          <section className="upload-card">

            <div className="section-heading">
              <div>
                <h2>Upload your resume</h2>
                <p>Start with your existing resume in PDF format.</p>
              </div>

              <div className="step-number">01</div>
            </div>

            <div
              className={`upload-area ${
                isDragging ? "dragging" : ""
              }`}
              onDragOver={(event) => {
                event.preventDefault();
                setIsDragging(true);
              }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={handleDrop}
            >
              <div className="upload-icon">↑</div>

              <h3>Drop your resume here</h3>

              <p>or choose a file from your device</p>

              <button
                className="secondary-button"
                onClick={() => fileInputRef.current?.click()}
                disabled={loading}
              >
                Browse files
              </button>

              <input
                ref={fileInputRef}
                type="file"
                accept=".pdf,application/pdf"
                hidden
                onChange={(event) =>
                  handleFileSelection(event.target.files[0])
                }
              />

              <span className="file-hint">
                PDF only · Maximum file size: 10 MB
              </span>
            </div>

            {file && (
              <div className="file-card">
                <div className="pdf-icon">PDF</div>

                <div className="file-details">
                  <strong>{file.name}</strong>
                  <span>{formatFileSize(file.size)}</span>
                </div>

                <button
                  className="remove-button"
                  onClick={() => {
                    setFile(null);
                    if (fileInputRef.current) {
                      fileInputRef.current.value = "";
                    }
                  }}
                  disabled={loading}
                  aria-label="Remove selected file"
                >
                  ×
                </button>
              </div>
            )}

            <button
              className="primary-button generate-button"
              onClick={generatePortfolio}
              disabled={!file || loading}
            >
              {loading && loadingAction === "generate"
                ? "Generating your portfolio..."
                : "Generate My Portfolio →"}
            </button>

            {loading && loadingAction === "generate" && (
              <div className="loading-message">
                <div className="spinner"></div>
                <span>
                  Analyzing your resume and building your website...
                </span>
              </div>
            )}

          </section>
        )}

        {/* ERROR AND SUCCESS MESSAGES */}
        {error && (
          <div className="message error-message" role="alert">
            <span>!</span>
            {error}
          </div>
        )}

        {success && (
          <div className="message success-message" role="status">
            <span>✓</span>
            {success}
          </div>
        )}

        {/* GENERATED PORTFOLIO SECTION */}
        {portfolio && (
          <section className="portfolio-section">

            <div className="portfolio-heading">
              <div>
                <div className="section-eyebrow">YOUR WEBSITE</div>
                <h2>Your portfolio is ready!</h2>
                <p>
                  Preview it, customize it with AI, or download
                  the HTML file.
                </p>
              </div>

              <span className="generated-badge">
                ● Generated
              </span>
            </div>

            {/* ACTION BUTTONS */}
            <div className="action-bar">
              <button
                className="primary-button"
                onClick={downloadPortfolio}
              >
                ↓ Download HTML
              </button>

              <button
                className="secondary-button"
                onClick={() => setShowEditor(!showEditor)}
              >
                {showEditor ? "Hide HTML Editor" : "View HTML Code"}
              </button>

              <button
                className="secondary-button"
                onClick={generatePortfolio}
                disabled={loading || !file}
              >
                ↻ Regenerate
              </button>

              <button
                className="text-button"
                onClick={resetApp}
                disabled={loading}
              >
                Start over
              </button>
            </div>

            {/* AI MODIFICATION PANEL */}
            <div className="modify-card">
              <div className="modify-heading">
                <div className="modify-icon">✦</div>

                <div>
                  <h3>Customize with AI</h3>
                  <p>
                    Tell AI what you'd like to change in your
                    portfolio.
                  </p>
                </div>
              </div>

              <textarea
                placeholder="Example: Give my portfolio a dark theme with purple accents and make the projects section more prominent..."
                value={instruction}
                onChange={(event) =>
                  setInstruction(event.target.value)
                }
                disabled={loading}
                rows={3}
              />

              <div className="modify-footer">
                <span>Describe your changes in plain English.</span>

                <button
                  className="primary-button"
                  onClick={modifyPortfolio}
                  disabled={!instruction.trim() || loading}
                >
                  {loading && loadingAction === "modify"
                    ? "Applying changes..."
                    : "Apply Changes →"}
                </button>
              </div>

              {loading && loadingAction === "modify" && (
                <div className="loading-message">
                  <div className="spinner"></div>
                  <span>Updating your portfolio with AI...</span>
                </div>
              )}
            </div>

            {/* HTML EDITOR */}
            {showEditor && (
              <div className="editor-card">
                <div className="editor-heading">
                  <div>
                    <h3>HTML Editor</h3>
                    <p>
                      You can directly edit your generated HTML here.
                    </p>
                  </div>

                  <span className="editor-label">HTML</span>
                </div>

                <Editor
                  height="400px"
                  defaultLanguage="html"
                  value={portfolio}
                  onChange={(value) =>
                    setPortfolio(value || "")
                  }
                  theme="vs-dark"
                  options={{
                    minimap: { enabled: false },
                    wordWrap: "on",
                    fontSize: 13,
                    automaticLayout: true,
                    scrollBeyondLastLine: false,
                  }}
                />
              </div>
            )}

            {/* LIVE PREVIEW */}
            <div className="preview-card">
              <div className="preview-heading">
                <div>
                  <h3>Live Preview</h3>
                  <p>This is how your portfolio website looks.</p>
                </div>

                <span className="preview-label">
                  <span></span> Website Preview
                </span>
              </div>

              <iframe
                title="Generated Portfolio"
                srcDoc={portfolio}
                sandbox="allow-scripts"
                className="portfolio-iframe"
              />
            </div>

          </section>
        )}

      </main>

      {/* FOOTER */}
      <footer className="footer">
        <p>
          Built with <span>♥</span> using AI · Resume2Portfolio
        </p>
      </footer>

    </div>
  );
}

export default App;
