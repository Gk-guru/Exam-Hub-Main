import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { apiGetExams, apiSubmitAttempt } from "../lib/api";

export default function ExamPage() {
  const { examId } = useParams();
  const navigate = useNavigate();

  const [exam, setExam] = useState(null);
  const [answers, setAnswers] = useState([]);
  const [timeLeft, setTimeLeft] = useState(0);
  const [submitted, setSubmitted] = useState(false);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const exams = await apiGetExams();
        const found = exams.find((e) => e._id === examId);
        if (found) {
          setExam(found);
          setAnswers(new Array(found.questions.length).fill(-1));
          setTimeLeft(found.timeLimit * 60);
        }
      } catch (err) {
        console.error("Failed to load exam:", err);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [examId]);

  useEffect(() => {
    if (timeLeft <= 0 || submitted || !exam) return;
    const timer = setTimeout(() => setTimeLeft((prev) => prev - 1), 1000);
    if (timeLeft === 1) handleSubmit();
    return () => clearTimeout(timer);
  }, [timeLeft, submitted, exam]);

  const handleSubmit = async () => {
    if (submitted) return;
    setSubmitted(true);
    try {
      const res = await apiSubmitAttempt(examId, answers);
      setResult(res);
    } catch (err) {
      console.error("Submit failed:", err);
      setSubmitted(false);
    }
  };

  const selectAnswer = (qIndex, optIndex) => {
    setAnswers((prev) => {
      const newAnswers = [...prev];
      newAnswers[qIndex] = optIndex;
      return newAnswers;
    });
  };

  const formatTime = (secs) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m}:${s < 10 ? "0" : ""}${s}`;
  };

  if (loading) return <div className="page-center"><p>Loading exam...</p></div>;
  if (!exam) return <div className="page-center"><p>Exam not found</p></div>;

  if (result) {
    return (
      <div className="page-center">
        <div className="result-card">
          <h2>Exam Completed!</h2>
          <p>{exam.title}</p>
          <div className="score-display">{result.score} / {result.total}</div>
          <div className="score-percentage">
            {result.total ? Math.round((result.score / result.total) * 100) : 0}%
          </div>
          <button className="btn-primary" onClick={() => navigate("/dashboard")}>
            Back to Dashboard
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="exam-container">
      <div className="exam-header">
        <h2>{exam.title}</h2>
        <div className={`exam-timer ${timeLeft < 60 ? "warning" : ""}`}>
          {formatTime(timeLeft)}
        </div>
      </div>

      {exam.questions.map((q, qi) => (
        <div className="question-card" key={q._id}>
          <h3>Q{qi + 1}. {q.questionText}</h3>
          <ul className="options-list">
            {q.options.map((opt, oi) => (
              <li
                key={oi}
                className={answers[qi] === oi ? "selected" : ""}
                onClick={() => selectAnswer(qi, oi)}
              >
                {opt}
              </li>
            ))}
          </ul>
        </div>
      ))}

      <button className="btn-primary" onClick={handleSubmit}>Submit Exam</button>
    </div>
  );
}

