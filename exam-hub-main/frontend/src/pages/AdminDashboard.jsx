import { useState, useEffect } from "react";
import {
  apiGetUsers,
  apiApproveUser,
  apiDeleteUser,
  apiGetExams,
  apiUpdateExam,
  apiGetAttempts,
} from "../lib/api";

export default function AdminDashboard() {
  const [tab, setTab] = useState("teachers");
  const [users, setUsers] = useState([]);
  const [exams, setExams] = useState([]);
  const [attempts, setAttempts] = useState([]);

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    try {
      const u = await apiGetUsers();
      setUsers(u);
      const e = await apiGetExams();
      setExams(e);
      const a = await apiGetAttempts();
      setAttempts(a);
    } catch (err) {
      console.error(err);
    }
  }

  async function handleApprove(id) {
    await apiApproveUser(id);
    loadData();
  }

  async function handleDelete(id) {
    await apiDeleteUser(id);
    loadData();
  }

  async function handleExamStatus(id, status) {
    await apiUpdateExam(id, { status });
    loadData();
  }

  const teachers = users.filter((u) => u.role === "teacher");
  const students = users.filter((u) => u.role === "student");

  return (
    <div className="dashboard">
      <h2>Admin Dashboard</h2>

      <div className="tabs">
        <button className={`tab-btn ${tab === "teachers" ? "active" : ""}`} onClick={() => setTab("teachers")}>
          Teachers
        </button>
        <button className={`tab-btn ${tab === "students" ? "active" : ""}`} onClick={() => setTab("students")}>
          Students
        </button>
        <button className={`tab-btn ${tab === "exams" ? "active" : ""}`} onClick={() => setTab("exams")}>
          Exams
        </button>
        <button className={`tab-btn ${tab === "results" ? "active" : ""}`} onClick={() => setTab("results")}>
          Results
        </button>
      </div>

      {tab === "teachers" && (
        <div>
          <h3>Teachers</h3>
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
              {teachers.map((t) => (
                <tr key={t._id}>
                  <td>{t.name}</td>
                  <td>{t.username}</td>
                  <td>
                    <span className={`badge ${t.approved ? "badge-approved" : "badge-pending"}`}>
                      {t.approved ? "Approved" : "Pending"}
                    </span>
                  </td>
                  <td className="gap-8">
                    {!t.approved && (
                      <button className="btn btn-approve" onClick={() => handleApprove(t._id)}>
                        Approve
                      </button>
                    )}
                    <button className="btn btn-danger" onClick={() => handleDelete(t._id)}>
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
              {teachers.length === 0 && (
                <tr><td colSpan={4}>No teachers found</td></tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {tab === "students" && (
        <div>
          <h3>Students</h3>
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
                  <td>
                    <span className={`badge ${s.approved ? "badge-approved" : "badge-pending"}`}>
                      {s.approved ? "Approved" : "Pending"}
                    </span>
                  </td>
                  <td className="gap-8">
                    {!s.approved && (
                      <button className="btn btn-approve" onClick={() => handleApprove(s._id)}>
                        Approve
                      </button>
                    )}
                    <button className="btn btn-danger" onClick={() => handleDelete(s._id)}>
                      Delete
                    </button>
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

      {tab === "exams" && (
        <div>
          <h3>Exam Approvals</h3>
          <table className="data-table">
            <thead>
              <tr>
                <th>Title</th>
                <th>Subject</th>
                <th>Questions</th>
                <th>Status</th>
                <th>Created By</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {exams.map((ex) => (
                <tr key={ex._id}>
                  <td>{ex.title}</td>
                  <td>{ex.subject}</td>
                  <td>{ex.questions ? ex.questions.length : 0}</td>
                  <td><span className={`badge badge-${ex.status}`}>{ex.status}</span></td>
                  <td>{ex.createdBy ? ex.createdBy.name : "-"}</td>
                  <td className="gap-8">
                    {ex.status === "pending" && (
                      <>
                        <button className="btn btn-approve" onClick={() => handleExamStatus(ex._id, "approved")}>
                          Approve
                        </button>
                        <button className="btn btn-danger" onClick={() => handleExamStatus(ex._id, "rejected")}>
                          Reject
                        </button>
                      </>
                    )}
                  </td>
                </tr>
              ))}
              {exams.length === 0 && (
                <tr><td colSpan={6}>No exams found</td></tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {tab === "results" && (
        <div>
          <h3>All Results</h3>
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

