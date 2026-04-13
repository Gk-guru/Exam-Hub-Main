const API_BASE = "http://localhost:5000/api";

function getHeaders() {
  const user = localStorage.getItem("user");
  const headers = { "Content-Type": "application/json" };
  
  if (user) {
    const parsed = JSON.parse(user);
    headers["x-user-id"] = parsed._id;
    headers["x-user-role"] = parsed.role;
    headers["x-user-name"] = parsed.name;
  }
  
  return headers;
}

export async function apiLogin(username, password) {
  const res = await fetch(API_BASE + "/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username: username.trim().toLowerCase(), password }),
  });
  
  const data = await res.json();
  
  if (!res.ok) throw new Error(data.message);
  return data;
}

export async function apiRegister(name, username, password, role) {
  const res = await fetch(API_BASE + "/auth/register", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name, username, password, role }),
  });
  
  const data = await res.json();
  
  if (!res.ok) throw new Error(data.message);
  return data;
}

export async function apiGetUsers() {
  const res = await fetch(API_BASE + "/users", { headers: getHeaders() });
  return res.json();
}

export async function apiApproveUser(id) {
  const res = await fetch(API_BASE + "/users/approve/" + id, {
    method: "PUT",
    headers: getHeaders(),
  });
  return res.json();
}

export async function apiDeleteUser(id) {
  const res = await fetch(API_BASE + "/users/" + id, {
    method: "DELETE",
    headers: getHeaders(),
  });
  return res.json();
}

export async function apiGetQuestions() {
  const res = await fetch(API_BASE + "/questions", { headers: getHeaders() });
  return res.json();
}

export async function apiAddQuestion(q) {
  const res = await fetch(API_BASE + "/questions", {
    method: "POST",
    headers: getHeaders(),
    body: JSON.stringify(q),
  });
  return res.json();
}

export async function apiDeleteQuestion(id) {
  const res = await fetch(API_BASE + "/questions/" + id, {
    method: "DELETE",
    headers: getHeaders(),
  });
  return res.json();
}

export async function apiUploadExcel(file) {
  const user = localStorage.getItem("user");
  const headers = {};
  
  if (user) {
    const parsed = JSON.parse(user);
    headers["x-user-id"] = parsed._id;
    headers["x-user-role"] = parsed.role;
  }
  
  const formData = new FormData();
  formData.append("file", file);
  
  const res = await fetch(API_BASE + "/questions/upload-excel", {
    method: "POST",
    headers: headers,
    body: formData,
  });
  
  return res.json();
}

export async function apiGetExams() {
  const res = await fetch(API_BASE + "/exams", { headers: getHeaders() });
  return res.json();
}

export async function apiGetExamByCode(code) {
  const res = await fetch(API_BASE + "/exams/code/" + code, { headers: getHeaders() });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message);
  return data;
}

export async function apiCreateExam(exam) {
  const res = await fetch(API_BASE + "/exams", {
    method: "POST",
    headers: getHeaders(),
    body: JSON.stringify(exam),
  });
  return res.json();
}

export async function apiUpdateExam(id, data) {
  const res = await fetch(API_BASE + "/exams/" + id, {
    method: "PUT",
    headers: getHeaders(),
    body: JSON.stringify(data),
  });
  return res.json();
}

export async function apiDeleteExam(id) {
  const res = await fetch(API_BASE + "/exams/" + id, {
    method: "DELETE",
    headers: getHeaders(),
  });
  return res.json();
}

export async function apiSubmitAttempt(examId, answers) {
  const res = await fetch(API_BASE + "/attempts", {
    method: "POST",
    headers: getHeaders(),
    body: JSON.stringify({ examId, answers }),
  });
  return res.json();
}

export async function apiGetAttempts() {
  const res = await fetch(API_BASE + "/attempts", { headers: getHeaders() });
  return res.json();
}