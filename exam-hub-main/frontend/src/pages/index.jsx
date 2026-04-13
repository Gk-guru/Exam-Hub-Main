import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { GraduationCap, ArrowRight, BookOpen, Users, Trophy, Sparkles, Shield, Clock } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";

export default function Index() {
  const navigate = useNavigate();

  const features = [
    { icon: BookOpen, title: "Question Banks", desc: "Build rich MCQ collections with subject tags and difficulty levels", color: "bg-primary/10 text-primary" },
    { icon: Users, title: "Role-Based Access", desc: "Admins, teachers, and students each get tailored dashboards", color: "bg-accent/10 text-accent" },
    { icon: Trophy, title: "Instant Results", desc: "Auto-scored exams with detailed performance breakdowns", color: "bg-success/10 text-success" },
    { icon: Clock, title: "Timed Exams", desc: "Set time limits with auto-submit for fair assessments", color: "bg-warning/10 text-warning" },
    { icon: Shield, title: "Approval Flow", desc: "Admin reviews and approves exams before they go live", color: "bg-primary/10 text-primary" },
    { icon: Sparkles, title: "Smart Filters", desc: "Filter questions by subject, topic, and difficulty", color: "bg-accent/10 text-accent" },
  ];

  return (
    <div className="min-h-screen bg-background">
      {/* Nav */}
      <header className="sticky top-0 z-50 border-b border-border/50 bg-background/80 backdrop-blur-lg">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-6">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary">
              <GraduationCap className="h-5 w-5 text-primary-foreground" />
            </div>
            <span className="text-lg font-extrabold text-foreground">Assessment Hub</span>
          </div>
          <div className="flex gap-2">
            <Button variant="ghost" onClick={() => navigate("/login")} className="font-semibold">Sign In</Button>
            <Button onClick={() => navigate("/register")} className="font-bold shadow-md shadow-primary/20">Get Started</Button>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,hsl(245_58%_51%/0.08),transparent_60%),radial-gradient(ellipse_at_bottom_right,hsl(12_90%_58%/0.06),transparent_50%)]" />
        <div className="relative mx-auto max-w-6xl px-6 pt-24 pb-20">
          <div className="text-center max-w-3xl mx-auto animate-fade-in">
            <div className="inline-flex items-center gap-2 rounded-full bg-primary/10 px-4 py-1.5 text-sm font-semibold text-primary mb-6">
              <Sparkles className="h-3.5 w-3.5" />
              Modern assessment platform
            </div>
            <h1 className="text-5xl sm:text-6xl font-extrabold text-foreground leading-[1.1] tracking-tight">
              Exams made{" "}
              <span className="bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">simple & smart</span>
            </h1>
            <p className="mt-6 text-lg text-muted-foreground max-w-xl mx-auto leading-relaxed">
              A complete exam management platform for teachers, students, and administrators. Create, take, and track assessments with ease.
            </p>
            <div className="mt-10 flex justify-center gap-4">
              <Button size="lg" onClick={() => navigate("/register")} className="h-13 px-8 text-base font-bold rounded-xl shadow-lg shadow-primary/25 hover:shadow-xl">
                Get Started Free <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
              <Button size="lg" variant="outline" onClick={() => navigate("/login")} className="h-13 px-8 text-base font-bold rounded-xl">
                Sign In
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="mx-auto max-w-6xl px-6 pb-24">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {features.map(f => (
            <Card key={f.title} className="border-border/50 hover:border-border hover:shadow-lg transition-all duration-300 group">
              <CardContent className="p-6">
                <div className={`inline-flex h-11 w-11 items-center justify-center rounded-xl ${f.color} mb-4 group-hover:scale-110 transition-transform`}>
                  <f.icon className="h-5 w-5" />
                </div>
                <h3 className="text-base font-bold text-foreground">{f.title}</h3>
                <p className="mt-1.5 text-sm text-muted-foreground leading-relaxed">{f.desc}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>
    </div>
  );
}
