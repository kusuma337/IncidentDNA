
import { useState, useEffect } from "react";
import axios from "axios";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

import {
  ShieldCheck, Activity, Brain, Database,
  Sparkles, Search, Save, Download,
  GitCompare, LoaderCircle, AlertTriangle
} from "lucide-react";

import "./App.css";

const API = "http://127.0.0.1:8000";

const SAMPLE =
  "Payment Service is experiencing database connection pool exhaustion and request timeouts";

const initialFeedback = {
  incident_id: "",
  service: "",
  error: "",
  root_cause: "",
  successful_solution: "",
  failed_solution: "",
  verified: false,
  simulated: true
};

function App() {
  const [tab, setTab] = useState("analyze");
  const [incident, setIncident] = useState("");
  const [useMemory, setUseMemory] = useState(true);
  const [result, setResult] = useState(null);
  const [comparison, setComparison] = useState(null);
  const [online, setOnline] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [query, setQuery] = useState("");
  const [memories, setMemories] = useState([]);
  const [insights, setInsights] = useState("");
  const [feedback, setFeedback] = useState(initialFeedback);

  useEffect(() => {
    const check = () => {
      axios.get(`${API}/health`, { timeout: 5000 })
        .then(() => setOnline(true))
        .catch(() => setOnline(false));
    };

    check();
    const timer = setInterval(check, 15000);
    return () => clearInterval(timer);
  }, []);

  const request = async (action) => {
    setLoading(true);
    setError("");
    setNotice("");

    try {
      await action();
    } catch (err) {
      const detail = err.response?.data?.detail;

      setError(
        typeof detail === "string"
          ? detail
          : "Request failed. Check backend server and input."
      );
    } finally {
      setLoading(false);
    }
  };

  const analyze = () => request(async () => {
    setResult(null);
    setComparison(null);

    const { data } = await axios.post(`${API}/analyze`, {
      incident,
      use_memory: useMemory
    });

    setResult(data);
  });

  const compare = () => request(async () => {
    setComparison(null);
    setResult(null);

    const without = await axios.post(`${API}/analyze`, {
      incident,
      use_memory: false
    });

    const withMemory = await axios.post(`${API}/analyze`, {
      incident,
      use_memory: true
    });

    setComparison({
      without: without.data,
      withMemory: withMemory.data
    });
  });

  const searchMemory = () => request(async () => {
    setMemories([]);
    setInsights("");

    const { data } = await axios.post(
      `${API}/memory/recall`, { query }
    );

    setMemories(data.memories);
    setNotice(`${data.memories_found} memories retrieved.`);
  });

  const reflectMemory = () => request(async () => {
    setInsights("");

    const { data } = await axios.post(
      `${API}/memory/reflect`, { query }
    );

    setInsights(data.insights);
  });

  const saveFeedback = (e) => {
    e.preventDefault();

    request(async () => {
      const { data } = await axios.post(
        `${API}/memory/retain`, feedback
      );

      setNotice(data.message);
      setFeedback(initialFeedback);
    });
  };

  const exportReport = () => {
    const report = result || comparison?.withMemory;
    if (!report) return;

    const blob = new Blob(
      [JSON.stringify(report, null, 2)],
      { type: "application/json" }
    );

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "IncidentDNA-report.json";
    link.click();

    URL.revokeObjectURL(url);
  };

  const activeReport = result || comparison?.withMemory;

  const tabs = [
    { id: "analyze", label: "Incident Analyzer", icon: Activity },
    { id: "memory", label: "Memory Explorer", icon: Database },
    { id: "feedback", label: "Resolution Feedback", icon: Save }
  ];

  const markdown = (content) => (
    <div className="markdown">
      <ReactMarkdown remarkPlugins={[remarkGfm]}>
        {content || ""}
      </ReactMarkdown>
    </div>
  );

  return (
    <div className="app">

      <aside className="sidebar">
        <div className="brand">
          <ShieldCheck size={36} />
          <div>
            <h2>IncidentDNA</h2>
            <small>Intelligence that remembers</small>
          </div>
        </div>

        <p className="nav-title">WORKSPACE</p>

        {tabs.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            disabled={loading}
            className={`nav-button ${tab === id ? "active" : ""}`}
            onClick={() => {
              setTab(id);
              setError("");
              setNotice("");
            }}
          >
            <Icon size={19} />
            {label}
          </button>
        ))}

        <div className="sidebar-footer">
          <Brain size={22} />
          <strong>Persistent AI Memory</strong>
          <small>Powered by Hindsight + Groq</small>
        </div>
      </aside>

      <main className="workspace">

        <header className="topbar">
          <div>
            <span className="eyebrow">AI OPERATIONS CENTER</span>
            <h1>Incident Intelligence</h1>
            <p>Investigate. Remember. Improve.</p>
          </div>

          <span className={`status ${online ? "online" : "offline"}`}>
            ● Backend {online ? "Online" : "Offline"}
          </span>
        </header>

        <section className="stats">
          <div className="stat">
            <Activity />
            <span>Backend status</span>
            <h2>{online ? "Online" : "Offline"}</h2>
          </div>

          <div className="stat">
            <Brain />
            <span>Memory mode</span>
            <h2>{useMemory ? "Enabled" : "Disabled"}</h2>
          </div>

          <div className="stat">
            <Database />
            <span>Retrieved memories</span>
            <h2>{activeReport?.memories_found ?? "—"}</h2>
          </div>

          <div className="stat">
            <ShieldCheck />
            <span>Analysis status</span>
            <h2>
              {loading ? "Processing" : activeReport ? "Complete" : "Ready"}
            </h2>
          </div>
        </section>

        {error && (
          <div className="error">
            <AlertTriangle size={18} /> {error}
          </div>
        )}

        {notice && <div className="notice">{notice}</div>}

        {loading && (
          <div className="loading">
            <LoaderCircle className="spin" />
            Processing request. Please wait...
          </div>
        )}

        {tab === "analyze" && (
          <>
            <section className="panel">
              <div className="panel-heading">
                <h2><Activity /> New Incident</h2>

                <button
                  className="secondary"
                  disabled={loading}
                  onClick={() => setIncident(SAMPLE)}
                >
                  Load demo incident
                </button>
              </div>

              <p>
                Enter sanitized error logs or an incident description.
                Do not include credentials or personal data.
              </p>

              <textarea
                rows={6}
                value={incident}
                disabled={loading}
                onChange={(e) => setIncident(e.target.value)}
                placeholder="Describe the service failure, error logs, symptoms..."
              />

              <label className="toggle">
                <input
                  type="checkbox"
                  checked={useMemory}
                  disabled={loading}
                  onChange={(e) => setUseMemory(e.target.checked)}
                />
                <Brain size={20} />
                Enable Hindsight persistent memory
              </label>

              <div className="actions">
                <button
                  className="primary"
                  onClick={analyze}
                  disabled={loading || !online || incident.trim().length < 10}
                >
                  <Sparkles size={18} /> Analyze Incident
                </button>

                <button
                  className="secondary"
                  onClick={compare}
                  disabled={loading || !online || incident.trim().length < 10}
                >
                  <GitCompare size={18} /> Compare Memory ON / OFF
                </button>
              </div>
            </section>

            {result && (
              <div className="result-grid">
                <section className="panel">
                  <div className="panel-heading">
                    <h2><Sparkles /> AI Incident Report</h2>
                    <button className="secondary" onClick={exportReport}>
                      <Download size={16} /> Export
                    </button>
                  </div>
                  {markdown(result.analysis)}
                </section>

                <section className="panel">
                  <h2><Database /> Memory Intelligence</h2>
                  <p>{result.memories_found} memory records retrieved</p>

                  {result.past_memories.map((memory, i) => (
                    <div className="memory-card" key={i}>
                      <small>MEMORY {i + 1}</small>
                      <p>{memory}</p>
                    </div>
                  ))}

                  {result.memories_found === 0 && (
                    <p>No historical memories retrieved.</p>
                  )}

                  <h3>Reflection Insights</h3>
                  {markdown(result.memory_insights)}
                </section>
              </div>
            )}

            {comparison && (
              <>
                <section className="panel">
                  <div className="panel-heading">
                    <h2><GitCompare /> Memory Comparison</h2>
                    <button className="secondary" onClick={exportReport}>
                      <Download size={16} /> Export memory report
                    </button>
                  </div>
                  <p>
                    Same incident, two AI runs.
                    Compare historical evidence and recommendations.
                  </p>
                </section>

                <div className="comparison-grid">
                  <section className="panel">
                    <h2>Memory OFF</h2>
                    <p>Memories: {comparison.without.memories_found}</p>
                    {markdown(comparison.without.analysis)}
                  </section>

                  <section className="panel">
                    <h2 className="accent">Memory ON</h2>
                    <p>Memories: {comparison.withMemory.memories_found}</p>
                    {markdown(comparison.withMemory.analysis)}
                  </section>
                </div>
              </>
            )}
          </>
        )}

        {tab === "memory" && (
          <section className="panel">
            <h2><Database /> Memory Explorer</h2>
            <p>Search previous incidents and discover lessons.</p>

            <textarea
              rows={3}
              value={query}
              disabled={loading}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search database errors, network failures..."
            />

            <div className="actions">
              <button
                className="primary"
                disabled={loading || !online || query.trim().length < 3}
                onClick={searchMemory}
              >
                <Search size={18} /> Recall Memories
              </button>

              <button
                className="secondary"
                disabled={loading || !online || query.trim().length < 3}
                onClick={reflectMemory}
              >
                <Brain size={18} /> Reflect
              </button>
            </div>

            {memories.map((memory, i) => (
              <div className="memory-card" key={i}>
                <small>MEMORY {i + 1}</small>
                <p>{memory}</p>
              </div>
            ))}

            {insights && markdown(insights)}
          </section>
        )}

        {tab === "feedback" && (
          <section className="panel">
            <h2><Save /> Resolution Feedback</h2>
            <p>
              Store verified incident outcomes so future investigations
              can benefit from previous experience.
            </p>

            <form onSubmit={saveFeedback}>
              {[
                ["incident_id", "Incident ID"],
                ["service", "Service Name"],
                ["error", "Error Description"],
                ["root_cause", "Confirmed Root Cause"],
                ["successful_solution", "Successful Solution"],
                ["failed_solution", "Failed Solution (Optional)"]
              ].map(([key, label]) => (
                <label className="field" key={key}>
                  {label}
                  <textarea
                    rows={key === "incident_id" || key === "service" ? 1 : 3}
                    required={key !== "failed_solution"}
                    disabled={loading}
                    value={feedback[key]}
                    onChange={(e) => setFeedback({
                      ...feedback,
                      [key]: e.target.value
                    })}
                  />
                </label>
              ))}

              <label className="toggle">
                <input
                  type="checkbox"
                  checked={feedback.simulated}
                  onChange={(e) => setFeedback({
                    ...feedback,
                    simulated: e.target.checked
                  })}
                />
                This is a simulated incident
              </label>

              <label className="toggle">
                <input
                  type="checkbox"
                  checked={feedback.verified}
                  onChange={(e) => setFeedback({
                    ...feedback,
                    verified: e.target.checked
                  })}
                />
                I have verified this resolution
              </label>

              <button
                className="primary"
                type="submit"
                disabled={loading || !online || !feedback.verified}
              >
                <Save size={18} /> Save to Hindsight
              </button>
            </form>
          </section>
        )}

        <footer>
          IncidentDNA · AI-assisted recommendations require engineer verification.
        </footer>

      </main>
    </div>
  );
}

export default App;
