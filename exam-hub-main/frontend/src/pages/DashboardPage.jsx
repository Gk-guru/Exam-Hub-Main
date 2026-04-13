import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import AdminDashboard from "./AdminDashboard";
import TeacherDashboard from "./TeacherDashboard";
import StudentDashboard from "./StudentDashboard";

export default function DashboardPage() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);

  useEffect(() => {
    try {
      const u = JSON.parse(localStorage.getItem("user") || "null");
      if (!u) { navigate("/login"); return; }
      setUser(u);
    } catch {
      localStorage.removeItem("user");
      navigate("/login");
    }
  }, [navigate]);

  if (!user) return null;

  const content = (() => {
    switch (user.role) {
      case "admin": return <AdminDashboard />;
      case "teacher": return <TeacherDashboard />;
      default: return <StudentDashboard />;
    }
  })();

  return content;
}

