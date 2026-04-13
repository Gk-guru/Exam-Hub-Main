import { useState, useEffect } from "react";
import {
  apiGetUsers,
  apiApproveUser,
  apiGetQuestions,
  apiAddQuestion,
  apiDeleteQuestion,
  apiUploadExcel,
  apiGetExams,
  apiCreateExam,
  apiDeleteExam,
  apiGetAttempts,
} from "../lib/api";

function TeacherDashboard() {
  const [tab, setTab] = useState("questions");
  const [users, setUsers] = useState([]);
  const [questions, setQuestions] = useState([]);
  const [exams, setExams] = useState([]);
  const [attempts, setAttempts] = useState([]);

  const [qText, setQText] = useState("");
  const [opt1, setOpt1] = useState("");
  const [opt2, setOpt2] = useState("");
  const [opt3, setOpt3] = useState("");
  const [opt4, setOpt4] = useState("");
  const [correctAns, setCorrectAns] = useState(0);
  const [subject, setSubject] = useState("");
  const [topic, setTopic] = useState("");
  const [difficulty, setDifficulty] = useState("medium");

  const [examTitle, setExamTitle] = useState("");
  const [examSubject, setExamSubject] = useState("");
  const [examTime, setExamTime] = useState(30);
  const [selectedQs, setSelectedQs] = useState([]);

  const [filterSubject, setFilterSubject] = useState("");
  const [filterTopic, setFilterTopic] = useState("");
  const [filterDifficulty, setFilterDifficulty] = useState("");

  const [msg, setMsg] = useState("");

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    try {
      const u = await apiGetUsers();
      setUsers(u);
      const q = await apiGetQuestions();
      setQuestions(q);
      const e = await apiGetExams();
      setExams(e);
      const a = await apiGetAttempts();
      setAttempts(a);
    } catch (err) {
      console.error("Failed to load dashboard data:", err);
    }
  }

  const handleAddQuestion = async (e) => {
    e.preventDefault();
    try {
      await apiAddQuestion({
        questionText: qText,
        options: [opt1, opt2, opt3, opt4],
        correctAnswer: correctAns,
        subject,
        topic,
        difficulty,
      });
      setQText("");
      setOpt1("");
      setOpt2("");
      setOpt3("");
      setOpt4("");
      setCorrectAns(0);
      setSubject("");
      setTopic("");
      setDifficulty("medium");
      setMsg("Question added successfully!");
      loadData();
    } catch (err) {
      setMsg("Failed to add question: " + err.message);
    }
  };

  const handleUploadExcel = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const result = await apiUploadExcel(file);
      setMsg(result.message || `${result.count || 0} questions added successfully`);
      loadData();
    } catch (err) {
      setMsg("Upload failed: " + (err.message || "Unknown error"));
    }
  };

  const downloadTemplate = () => {
    const csvContent =
      "QuestionText,Option1,Option2,Option3,Option4,CorrectAnswer,Subject,Topic,Difficulty\n" +
      "What is 2+2?,2,3,4,5,2,Math,Arithmetic,easy\n";
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "question_template.csv";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleCreateExam = async (e) => {
    e.preventDefault();
    if (selectedQs.length === 0) {
      setMsg("Please select at least one question");
      return;
    }
    try {
      await apiCreateExam({
        title: examTitle,
        subject: examSubject,
        questions: selectedQs,
        timeLimit: examTime,
      });
      setExamTitle("");
      setExamSubject("");
      setExamTime(30);
      setSelectedQs([]);
      setMsg("Exam created! Waiting for admin approval.");
      loadData();
    } catch (err) {
      setMsg("Failed to create exam: " + err.message);
    }
  };

  const toggleQuestion = (id) => {
    setSelectedQs((prev) =>
      prev.includes(id) ? prev.filter((q) => q !== id) : [...prev, id]
    );
  };

  const handleApproveStudent = async (id) => {
    try {
      await apiApproveUser(id);
      loadData();
    } catch (err) {
      console.error("Failed to approve student:", err);
    }
  };

  const students = users.filter((u) => u.role === "student");

  const filteredQuestions = questions.filter((q) => {
    if (filterSubject && q.subject !== filterSubject) return false;
    if (filterTopic && q.topic !== filterTopic) return false;
    if (filterDifficulty && q.difficulty !== filterDifficulty) return false;
    return true;
  });

  const uniqueSubjects = [...new Set(questions.map((q) => q.subject).filter(Boolean))];
  const uniqueTopics = [...new Set(questions.map((q) => q.topic).filter(Boolean))];

  return (
    <div className="dashboard">
      <h2>Teacher Dashboard</h2>
      {msg && <div className="success-msg">{msg}</div>}

      <div className="tabs">
        <button className={"tab-btn " + (tab === "questions" ? "active" : "")} onClick={() => setTab("questions")}>Questions</button>
        <button className={"tab-btn " + (tab === "exams" ? "active" : "")} onClick={() => setTab("exams")}>Exams</button>
        <button className={"tab-btn " + (tab === "create-exam" ? "active" : "")} onClick={() => setTab("create-exam")}>Create Exam</button>
        <button className={"tab-btn " + (tab === "students" ? "active" : "")} onClick={() => setTab("students")}>Students</button>
        <button className={"tab-btn " + (tab === "results" ? "active" : "")} onClick={() => setTab("results")}>Results</button>
      </div>

      {tab === "questions" && (
        <div>
          <div className="card">
            <h3>Add Question</h3>
            <form onSubmit={handleAddQuestion}>
              <div className="form-group">
                <label>Question Text</label>
                <textarea value={qText} onChange={(e) => setQText(e.target.value)} rows={2} placeholder="Enter the question" />
              </div>
              <div className="grid-2">
                <div className="form-group">
                  <label>Option 1</label>
                  <input value={opt1} onChange={(e) => setOpt1(e.target.value)} placeholder="Option 1" />
                </div>
                <div className="form-group">
                  <label>Option 2</label>
                  <input value={opt2} onChange={(e) => setOpt2(e.target.value)} placeholder="Option 2" />
                </div>
                <div className="form-group">
                  <label>Option 3</label>
                  <input value={opt3} onChange={(e) => setOpt3(e.target.value)} placeholder="Option 3" />
                </div>
                <div className="form-group">
                  <label>Option 4</label>
                  <input value={opt4} onChange={(e) => setOpt4(e.target.value)} placeholder="Option 4" />
                </div>
              </div>
              <div className="grid-3">
                <div className="form-group">
                  <label>Correct Answer</label>
                  <select value={correctAns} onChange={(e) => setCorrectAns(Number(e.target.value))}>
                    <option value={0}>Option 1</option>
                    <option value={1}>Option 2</option>
                    <option value={2}>Option 3</option>
                    <option value={3}>Option 4</option>
                  </select>
                </div>
                <div className="form-group">
                  <label>Subject</label>
                  <input value={subject} onChange={(e) => setSubject(e.target.value)} placeholder="e.g. Math" />
                </div>
                <div className="form-group">
                  <label>Topic</label>
                  <input value={topic} onChange={(e) => setTopic(e.target.value)} placeholder="e.g. Algebra" />
                </div>
              </div>
              <div className="form-group">
                <label>Difficulty</label>
                <select value={difficulty} onChange={(e) => setDifficulty(e.target.value)}>
                  <option value="easy">Easy</option>
                  <option value="medium">Medium</option>
                  <option value="hard">Hard</option>
                </select>
              </div>
              <button type="submit" className="btn-primary">Add Question</button>
            </form>
          </div>

          <div className="card mt-16">
            <h3>Upload Questions from Excel</h3>
            <p style={{ fontSize: "14px", color: "#666", marginBottom: "12px" }}>
              Columns: QuestionText, Option1, Option2, Option3, Option4, CorrectAnswer, Subject, Topic, Difficulty
            </p>
            <div className="gap-8">
              <input type="file" accept=".xlsx,.xls,.csv" onChange={handleUploadExcel} />
              <button className="btn btn-secondary" onClick={downloadTemplate}>Download Template</button>
            </div>
          </div>

          <div className="card mt-16">
            <h3>All Questions ({questions.length})</h3>
            <table className="data-table">
              <thead>
                <tr>
                  <th>Question</th>
                  <th>Subject</th>
                  <th>Topic</th>
                  <th>Difficulty</th>
                  <th>Created By</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {questions.map((q) => (
                  <tr key={q._id}>
                    <td>{q.questionText}</td>
                    <td>{q.subject}</td>
                    <td>{q.topic}</td>
                    <td><span className={"badge badge-" + q.difficulty}>{q.difficulty}</span></td>
                    <td>{q.createdBy ? q.createdBy.name : "-"}</td>
                    <td>
                      <button className="btn btn-danger" onClick={() => { apiDeleteQuestion(q._id).then(loadData); }}>Delete</button>
                    </td>
                  </tr>
                ))}
                {questions.length === 0 && (
                  <tr><td colSpan={6}>No questions yet</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === "exams" && (
        <div>
          <h3>My Exams</h3>
          <table className="data-table">
            <thead>
              <tr>
                <th>Title</th>
                <th>Exam Code</th>
                <th>Subject</th>
                <th>Questions</th>
                <th>Time (min)</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {exams.map((ex) => (
                <tr key={ex._id}>
                  <td>{ex.title}</td>
                  <td><span style={{ fontWeight: "bold", letterSpacing: "2px", color: "#1a73e8" }}>{ex.examCode || "-"}</span></td>
                  <td>{ex.subject}</td>
                  <td>{ex.questions ? ex.questions.length : 0}</td>
                  <td>{ex.timeLimit}</td>
                  <td><span className={"badge badge-" + ex.status}>{ex.status}</span></td>
                  <td>
                    <button className="btn btn-danger" onClick={() => apiDeleteExam(ex._id).then(loadData)}>Delete</button>
                  </td>
                </tr>
              ))}
              {exams.length === 0 && (
                <tr><td colSpan={7}>No exams yet</td></tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {tab === "create-exam" && (
        <div className="card">
          <h3>Create Exam</h3>
          <form onSubmit={handleCreateExam}>
            <div className="grid-3">
              <div className="form-group">
                <label>Exam Title</label>
                <input value={examTitle} onChange={(e) => setExamTitle(e.target.value)} placeholder="e.g. Math Quiz 1" />
              </div>
              <div className="form-group">
                <label>Subject</label>
                <input value={examSubject} onChange={(e) => setExamSubject(e.target.value)} placeholder="e.g. Mathematics" />
              </div>
              <div className="form-group">
                <label>Time Limit (minutes)</label>
                <input type="number" value={examTime} onChange={(e) => setExamTime(Number(e.target.value))} min="1" />
              </div>
            </div>
            <h4 style={{ margin: "16px 0 8px" }}>Select Questions ({selectedQs.length} selected)</h4>
            <div className="filters">
              <select value={filterSubject} onChange={(e) => setFilterSubject(e.target.value)}>
                <option value="">All Subjects</option>
                {uniqueSubjects.map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
              <select value={filterTopic} onChange={(e) => setFilterTopic(e.target.value)}>
                <option value="">All Topics</option>
                {uniqueTopics.map((t) => <option key={t} value={t}>{t}</option>)}
              </select>
              <select value={filterDifficulty} onChange={(e) => setFilterDifficulty(e.target.value)}>
                <option value="">All Difficulties</option>
                <option value="easy">Easy</option>
                <option value="medium">Medium</option>
                <option value="hard">Hard</option>
              </select>
            </div>
            <table className="data-table">
              <thead>
                <tr>
                  <th>Select</th>
                  <th>Question</th>
                  <th>Subject</th>
                  <th>Topic</th>
                  <th>Difficulty</th>
                </tr>
              </thead>
              <tbody>
                {filteredQuestions.map((q) => {
                  const isSelected = selectedQs.includes(q._id);
                  return (
                    <tr key={q._id} onClick={() => toggleQuestion(q._id)} style={{ cursor: "pointer", background: isSelected ? "#e8eaf6" : "" }}>
                      <td><input type="checkbox" checked={isSelected} readOnly /></td>
                      <td>{q.questionText}</td>
                      <td>{q.subject}</td>
                      <td>{q.topic}</td>
                      <td><span className={"badge badge-" + q.difficulty}>{q.difficulty}</span></td>
                    </tr>
                  );
                })}
                {filteredQuestions.length === 0 && (
                  <tr><td colSpan={5}>No questions match filters</td></tr>
                )}
              </tbody>
            </table>
            <button type="submit" className="btn-primary mt-16">Create Exam</button>
          </form>
        </div>
      )}

      {tab === "students" && (
        <div>
          <h3>Approve Students</h3>
          <table className="data-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Username</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {students.map((s) => (
                <tr key={s._id}>
                  <td>{s.name}</td>
                  <td>{s.username}</td>
                  <td><span className={"badge " + (s.approved ? "badge-approved" : "badge-pending")}>{s.approved ? "Approved" : "Pending"}</span></td>
                  <td>
                    {!s.approved && <button className="btn btn-approve" onClick={() => handleApproveStudent(s._id)}>Approve</button>}
                  </td>
                </tr>
              ))}
              {students.length === 0 && (
                <tr><td colSpan={4}>No students found</td></tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {tab === "results" && (
        <div>
          <h3>Student Results</h3>
          <table className="data-table">
            <thead>
              <tr>
                <th>Student</th>
                <th>Exam</th>
                <th>Score</th>
                <th>Percentage</th>
              </tr>
            </thead>
            <tbody>
              {attempts.map((a) => (
                <tr key={a._id}>
                  <td>{a.studentId ? a.studentId.name : "-"}</td>
                  <td>{a.examId ? a.examId.title : "-"}</td>
                  <td>{a.score} / {a.total}</td>
                  <td>{a.total ? Math.round((a.score / a.total) * 100) : 0}%</td>
                </tr>
              ))}
              {attempts.length === 0 && (
                <tr><td colSpan={4}>No results yet</td></tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export default TeacherDashboard;

