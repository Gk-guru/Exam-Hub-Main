import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { apiGetAttempts, apiGetExamByCode } from "../lib/api";

function StudentDashboard() {
  const [tab, setTab] = useState("take-exam");
  const [attempts, setAttempts] = useState([]);
  const [examCode, setExamCode] = useState("");
  const [msg, setMsg] = useState("");
  const [currentExam, setCurrentExam] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    try {
      const a = await apiGetAttempts();
      setAttempts(a);
    } catch (err) {
      console.error("Failed to load attempts:", err);
    }
  }

  const handleJoinExam = async (e) => {
    e.preventDefault();
    setMsg("");
    setCurrentExam(null);

    const code = examCode.trim().toUpperCase();
    if (!code) {
      setMsg("Please enter an exam code");
      return;
    }

    try {
      const exam = await apiGetExamByCode(code);
      setCurrentExam(exam);
      const alreadyTaken = attempts.some((a) => a.examId && a.examId._id === exam._id);
      if (alreadyTaken) {
        setMsg("You have already taken this exam.");
        return;
      }
      navigate("/exam/" + exam._id);
    } catch (err) {
      if (err.message && err.message.includes("already attempted")) {
        setMsg("You have already taken this exam.");
      } else {
        setMsg(err.message || "Invalid exam code or server error");
      }
    }
  };

  const isCodeAlreadyTaken = () => {
    if (!currentExam) return false;
    return attempts.some((a) => a.examId && a.examId._id === currentExam._id);
  };

  return (
    <div className="dashboard">
      <h2>Student Dashboard</h2>

      <div className="tabs">
        <button className={"tab-btn " + (tab === "take-exam" ? "active" : "")} onClick={() => setTab("take-exam")}>Take Exam</button>
        <button className={"tab-btn " + (tab === "results" ? "active" : "")} onClick={() => setTab("results")}>My Results</button>
      </div>

      {tab === "take-exam" && (
        <div className="card">
          <h3>Enter Exam Code</h3>
          <p style={{ color: "#666", fontSize: "14px", marginBottom: "16px" }}>
            Enter the 6-character exam code provided by your teacher to start the exam.
          </p>

          {msg && <div className="error-msg">{msg}</div>}

          {isCodeAlreadyTaken() ? (
            <div style={{ color: "#d32f2f", fontWeight: "bold", margin: "20px 0" }}>
              You have already completed this exam.
            </div>
          ) : (
            <form onSubmit={handleJoinExam}>
              <div className="form-group">
                <label htmlFor="examCode">Exam Code</label>
                <input
                  id="examCode"
                  value={examCode}
                  onChange={(e) => setExamCode(e.target.value.toUpperCase())}
                  placeholder="e.g. A1B2C3"
                  maxLength={6}
                   style={{
                    letterSpacing: "4px",
                    fontSize: "20px",
                    textAlign: "center",
                    fontWeight: "bold",
                  }}
                />
              </div>

              <button type="submit" className="btn-primary">Join Exam</button>
            </form>
          )}
        </div>
      )}

      {tab === "results" && (
        <div>
          <h3>My Results</h3>

          <table className="data-table">
            <thead>
              <tr>
                <th>Exam</th>
                <th>Score</th>
                <th>Percentage</th>
              </tr>
            </thead>
            <tbody>
              {attempts.map((a) => (
                <tr key={a._id}>
                  <td>{a.examId ? a.examId.title : "-"}</td>
                  <td>{a.score} / {a.total}</td>
                  <td>{a.total ? Math.round((a.score / a.total) * 100) : 0}%</td>
                </tr>
              ))}
              {attempts.length === 0 && (
                <tr><td colSpan={3}>No attempts yet</td></tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export default StudentDashboard;

