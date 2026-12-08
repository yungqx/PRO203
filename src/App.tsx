import { useRef, useState } from "react";
import "./App.css";

type AnalysisResult = {
  title: string;
  description: string;
  category: string;
  severity: string;
};

type Deviation = AnalysisResult & {
  id: number;
  date: string;
  image: string;
  status: string;
};

function App() {
  const [page, setPage] = useState("dashboard");
  const [image, setImage] = useState<string | null>(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [filter, setFilter] = useState("Alle");
  const [message, setMessage] = useState("");

  const [deviations, setDeviations] = useState<Deviation[]>(() => {
    try {
      const saved = localStorage.getItem("deviations");
      return saved ? (JSON.parse(saved) as Deviation[]) : [];
    } catch {
      return [];
    }
  });

  const fileRef = useRef<HTMLInputElement>(null);

  function saveDeviations(items: Deviation[]) {
    try {
      localStorage.setItem("deviations", JSON.stringify(items));
      setDeviations(items);
    } catch {
      setMessage("Lagringen mislyktes. Prøv et mindre bilde.");
    }
  }

  function handleImage(file?: File) {
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setMessage("Velg en gyldig bildefil.");
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      setMessage("Bildet må være mindre enn 10 MB.");
      return;
    }

    const reader = new FileReader();

    reader.onload = () => {
      const img = new Image();

      img.onload = () => {
        const maxSize = 1200;

        const scale = Math.min(maxSize / img.width, maxSize / img.height, 1);

        const canvas = document.createElement("canvas");

        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);

        const context = canvas.getContext("2d");

        if (!context) {
          setMessage("Kunne ikke behandle bildet.");
          return;
        }

        context.drawImage(img, 0, 0, canvas.width, canvas.height);

        setImage(canvas.toDataURL("image/jpeg", 0.7));
        setResult(null);
        setMessage("");
      };

      img.onerror = () => {
        setMessage("Kunne ikke lese bildet.");
      };

      img.src = reader.result as string;
    };

    reader.onerror = () => {
      setMessage("Kunne ikke laste opp bildet.");
    };

    reader.readAsDataURL(file);
  }

  function analyzeImage() {
    if (!image) return;

    setAnalyzing(true);
    setResult(null);
    setMessage("");

    window.setTimeout(() => {
      setResult({
        title: "SKRIV INFO HER",
        description: "SKRIV INFO HER",
        category: "SKRIV INFO HER",
        severity: "Middels",
      });

      setAnalyzing(false);
    }, 1800);
  }

  function registerDeviation() {
    if (!image || !result) return;

    const newDeviation: Deviation = {
      id: Date.now(),
      ...result,
      date: new Date().toLocaleDateString("nb-NO"),
      image,
      status: "Ny",
    };

    saveDeviations([newDeviation, ...deviations]);

    setImage(null);
    setResult(null);

    if (fileRef.current) {
      fileRef.current.value = "";
    }

    setMessage("Avviket er registrert!");
    setPage("deviations");
  }

  function deleteDeviation(id: number) {
    const updated = deviations.filter((item) => item.id !== id);
    saveDeviations(updated);
  }

  function updateStatus(id: number, status: string) {
    const updated = deviations.map((item) =>
      item.id === id ? { ...item, status } : item,
    );

    saveDeviations(updated);
  }

  const filteredDeviations =
    filter === "Alle"
      ? deviations
      : deviations.filter((item) => item.status === filter);

  return (
    <div className="app">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-icon">A</div>
          <div>
            <h2>AvvikSmart</h2>
            <span>Avvikssystem</span>
          </div>
        </div>

        <nav>
          <button
            className={page === "dashboard" ? "nav-item active" : "nav-item"}
            onClick={() => {
              setPage("dashboard");
              setMessage("");
            }}>
            <span>▦</span> Dashboard
          </button>

          <button
            className={page === "register" ? "nav-item active" : "nav-item"}
            onClick={() => {
              setPage("register");
              setMessage("");
            }}>
            <span>＋</span> Registrer avvik
          </button>

          <button
            className={page === "deviations" ? "nav-item active" : "nav-item"}
            onClick={() => {
              setPage("deviations");
              setMessage("");
            }}>
            <span>☷</span> Avviksoversikt
          </button>
        </nav>

        <div className="sidebar-bottom">
          <div className="user-avatar">AD</div>
          <div>
            <strong>Demo bruker</strong>
            <span>Administrator</span>
          </div>
        </div>
      </aside>

      <main className="main">
        <header className="topbar">
          <div>
            <span className="breadcrumb">AvvikSmart / </span>
            <strong>
              {page === "dashboard"
                ? "Dashboard"
                : page === "register"
                  ? "Registrer avvik"
                  : "Avviksoversikt"}
            </strong>
          </div>

          <div className="topbar-right">
            <span className="online-dot"></span>
            Demo-system
          </div>
        </header>

        <div className="content">
          {message && <div className="success-message">{message}</div>}

          {page === "dashboard" && (
            <>
              <div className="page-heading">
                <div>
                  <h1>Dashboard</h1>
                  <p>
                    Velkommen til AvvikSmart. Her får du oversikt over avvik.
                  </p>
                </div>

                <button
                  className="primary-button"
                  onClick={() => {
                    setPage("register");
                    setMessage("");
                  }}>
                  + Registrer nytt avvik
                </button>
              </div>

              <div className="stats-grid">
                <div className="stat-card">
                  <span>Totalt antall avvik</span>
                  <h2>{deviations.length}</h2>
                  <small>Registrerte avvik</small>
                </div>

                <div className="stat-card">
                  <span>Nye avvik</span>
                  <h2>{deviations.filter((d) => d.status === "Ny").length}</h2>
                  <small>Krever oppfølging</small>
                </div>

                <div className="stat-card">
                  <span>Under behandling</span>
                  <h2>
                    {deviations.filter((d) => d.status === "Pågår").length}
                  </h2>
                  <small>Aktive saker</small>
                </div>

                <div className="stat-card">
                  <span>Ferdigbehandlet</span>
                  <h2>
                    {deviations.filter((d) => d.status === "Lukket").length}
                  </h2>
                  <small>Avsluttede saker</small>
                </div>
              </div>

              <section className="panel">
                <div className="panel-heading">
                  <div>
                    <h2>Siste registrerte avvik</h2>
                    <p>Oversikt over de siste hendelsene</p>
                  </div>

                  <button
                    className="text-button"
                    onClick={() => setPage("deviations")}>
                    Se alle →
                  </button>
                </div>

                {deviations.length === 0 ? (
                  <div className="empty-state">
                    <div className="empty-icon">▤</div>
                    <h3>Ingen avvik registrert ennå</h3>
                    <p>Start med å registrere ditt første avvik.</p>

                    <button
                      className="primary-button"
                      onClick={() => setPage("register")}>
                      Registrer avvik
                    </button>
                  </div>
                ) : (
                  <div className="table-wrapper">
                    <table>
                      <thead>
                        <tr>
                          <th>Avvik</th>
                          <th>Kategori</th>
                          <th>Dato</th>
                          <th>Alvorlighet</th>
                          <th>Status</th>
                        </tr>
                      </thead>

                      <tbody>
                        {deviations.slice(0, 5).map((d) => (
                          <tr key={d.id}>
                            <td>{d.title}</td>
                            <td>{d.category}</td>
                            <td>{d.date}</td>
                            <td>
                              <Severity value={d.severity} />
                            </td>
                            <td>
                              <Status value={d.status} />
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </section>
            </>
          )}

          {page === "register" && (
            <>
              <div className="page-heading">
                <div>
                  <h1>Registrer nytt avvik</h1>
                  <p>Ta bilde og la systemet identifisere avviket.</p>
                </div>
              </div>

              <section className="panel register-panel">
                <h2>1. Last opp eller ta bilde</h2>
                <p className="muted">
                  Velg et bilde av avviket du ønsker å registrere.
                </p>

                <input
                  ref={fileRef}
                  type="file"
                  accept="image/*"
                  capture="environment"
                  className="hidden-input"
                  onChange={(e) => handleImage(e.target.files?.[0])}
                />

                {!image ? (
                  <div className="upload-area">
                    <div className="upload-icon">↑</div>
                    <h3>Last opp et bilde</h3>
                    <p>Dra inn et bilde eller velg fra enheten din.</p>

                    <button
                      className="primary-button"
                      onClick={() => fileRef.current?.click()}>
                      Velg bilde
                    </button>

                    <span className="file-info">
                      PNG, JPG eller JPEG · Maks 10 MB
                    </span>
                  </div>
                ) : (
                  <div className="preview-area">
                    <img src={image} alt="Bilde av avvik" />

                    <button
                      className="secondary-button"
                      onClick={() => {
                        setImage(null);
                        setResult(null);

                        if (fileRef.current) {
                          fileRef.current.value = "";
                        }
                      }}>
                      Fjern bilde
                    </button>
                  </div>
                )}

                {image && (
                  <div className="analysis-section">
                    <h2>2. Analyser bildet</h2>
                    <p className="muted">
                      Systemet viser et simulert analyseforslag.
                    </p>

                    <button
                      className="primary-button analyze-button"
                      onClick={analyzeImage}
                      disabled={analyzing}>
                      {analyzing
                        ? "◌ Analyserer bildet..."
                        : "✧ Analyser bilde"}
                    </button>
                  </div>
                )}

                {analyzing && (
                  <div className="loading-box">
                    <div className="loader"></div>
                    <strong>Analyserer bildet</strong>
                    <p>Identifiserer mulige avvik...</p>
                  </div>
                )}

                {result && (
                  <div className="result-box">
                    <div className="result-heading">
                      <span className="result-check">✓</span>
                      <div>
                        <h3>Analyse fullført</h3>
                        <p>Et simulert avviksforslag er klart.</p>
                      </div>
                    </div>

                    <div className="result-fields">
                      <div>
                        <label>Avvik</label>
                        <strong>{result.title}</strong>
                      </div>

                      <div>
                        <label>Kategori</label>
                        <strong>{result.category}</strong>
                      </div>

                      <div>
                        <label>Alvorlighetsgrad</label>
                        <Severity value={result.severity} />
                      </div>

                      <div>
                        <label>Beskrivelse</label>
                        <strong>{result.description}</strong>
                      </div>
                    </div>

                    <p className="demo-note">
                      Demo: Resultatet er simulert og er ikke basert på
                      bildeanalyse.
                    </p>

                    <button
                      className="primary-button full-button"
                      onClick={registerDeviation}>
                      ✓ Bekreft og registrer avvik
                    </button>
                  </div>
                )}
              </section>
            </>
          )}

          {page === "deviations" && (
            <>
              <div className="page-heading">
                <div>
                  <h1>Avviksoversikt</h1>
                  <p>Administrer og følg opp registrerte avvik.</p>
                </div>

                <button
                  className="primary-button"
                  onClick={() => {
                    setPage("register");
                    setMessage("");
                  }}>
                  + Nytt avvik
                </button>
              </div>

              <section className="panel">
                <div className="panel-heading">
                  <div>
                    <h2>Alle avvik ({deviations.length})</h2>
                    <p>Filtrer avvik etter status.</p>
                  </div>

                  <select
                    className="filter-select"
                    value={filter}
                    onChange={(e) => setFilter(e.target.value)}>
                    <option>Alle</option>
                    <option>Ny</option>
                    <option>Pågår</option>
                    <option>Lukket</option>
                  </select>
                </div>

                {filteredDeviations.length === 0 ? (
                  <div className="empty-state">
                    <div className="empty-icon">▤</div>
                    <h3>Ingen avvik funnet</h3>
                    <p>Registrerte avvik vil vises her.</p>
                  </div>
                ) : (
                  <div className="deviation-grid">
                    {filteredDeviations.map((d) => (
                      <article className="deviation-card" key={d.id}>
                        <img src={d.image} alt={d.title} />

                        <div className="deviation-card-content">
                          <div className="card-title-row">
                            <h3>{d.title}</h3>
                            <Status value={d.status} />
                          </div>

                          <p>{d.description}</p>

                          <div className="card-meta">
                            <span>{d.category}</span>
                            <Severity value={d.severity} />
                          </div>

                          <small>Registrert: {d.date}</small>

                          <div className="card-actions">
                            <select
                              value={d.status}
                              onChange={(e) =>
                                updateStatus(d.id, e.target.value)
                              }>
                              <option>Ny</option>
                              <option>Pågår</option>
                              <option>Lukket</option>
                            </select>

                            <button
                              className="delete-button"
                              onClick={() => deleteDeviation(d.id)}>
                              Slett
                            </button>
                          </div>
                        </div>
                      </article>
                    ))}
                  </div>
                )}
              </section>
            </>
          )}
        </div>
      </main>
    </div>
  );
}

function Severity({ value }: { value: string }) {
  const className =
    value === "Høy" ? "high" : value === "Middels" ? "medium" : "low";

  return <span className={`severity ${className}`}>{value}</span>;
}

function Status({ value }: { value: string }) {
  const className =
    value === "Lukket" ? "closed" : value === "Pågår" ? "ongoing" : "new";

  return <span className={`status ${className}`}>{value}</span>;
}

export default App;
