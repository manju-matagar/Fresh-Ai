import React, { useState, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  FileText, 
  Search, 
  Map, 
  CheckCircle2, 
  XCircle, 
  TrendingUp, 
  Clock, 
  ExternalLink,
  Loader2,
  ChevronRight,
  ArrowLeft,
  Sparkles,
  BookOpen,
  GraduationCap,
  Upload,
  FileUp,
  Menu,
  X
} from "lucide-react";
import { Logo } from "./components/Logo";
import { AssessmentResult, LearningStep } from "./types";
import { assessSkills, generateLearningPlan } from "./services/geminiService";

export default function App() {
  const [step, setStep] = useState<"input" | "assessment" | "plan">("input");
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [jobDescription, setJobDescription] = useState("");
  const [resume, setResume] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [assessment, setAssessment] = useState<AssessmentResult | null>(null);
  const [learningPlan, setLearningPlan] = useState<LearningStep[] | null>(null);
  const [jdError, setJdError] = useState<string | null>(null);
  const [resumeError, setResumeError] = useState<string | null>(null);
  const [assessmentError, setAssessmentError] = useState<string | null>(null);

  const handleAssess = async () => {
    if (!jobDescription || !resume) {
      setAssessmentError("Please provide both job description and resume.");
      return;
    }

    setIsLoading(true);
    setAssessmentError(null);
    try {
      const data = await assessSkills(jobDescription, resume);
      setAssessment(data);
      setStep("assessment");
    } catch (err: any) {
      console.error("Assessment error:", err);
      const isLocal = window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1";
      const message = err?.message || "Check your inputs and try again.";
      const isPlaceholder = message.includes("invalid GEMINI_API_KEY") || message.includes("Missing or invalid");
      
      setAssessmentError(
        isLocal 
          ? `Local Setup Error: ${message}. To fix this: Create a file named ".env" in your project root and add: VITE_GEMINI_API_KEY=your_actual_key`
          : `Processing failed: ${message}`
      );
    } finally {
      setIsLoading(false);
    }
  };

  const generatePlan = async () => {
    if (!assessment?.missingSkills?.length) return;

    setIsLoading(true);
    setAssessmentError(null);
    try {
      const data = await generateLearningPlan(assessment.missingSkills);
      setLearningPlan(data);
      setStep("plan");
    } catch (err: any) {
      console.error("Learning plan error:", err);
      setAssessmentError(err?.message || "Failed to generate learning plan.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F5F5F5] text-[#141414] font-sans selection:bg-indigo-100">
      {/* Header */}
      <header className="border-b border-[#E5E5E5] bg-white sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div 
            className="flex items-center gap-3 cursor-pointer group"
            onClick={() => setStep("input")}
          >
            <div className="relative">
              <div className="w-10 h-10 bg-white border-2 border-black text-black rounded-md flex items-center justify-center group-hover:bg-black group-hover:text-white transition-all duration-300">
                <Logo size={28} className="group-hover:scale-110 transition-transform" />
              </div>
            </div>
            <span className="font-black text-2xl tracking-tighter text-black uppercase">Fresh<span className="text-gray-300">AI</span></span>
          </div>
          
          <div className="hidden md:flex gap-6 text-sm font-bold text-[#9e9e9e]">
            <button 
              onClick={() => setStep("input")}
              className={`hover:text-black transition-all cursor-pointer ${step === "input" ? "text-black underline underline-offset-8 decoration-2" : ""}`}
            >
              INPUT
            </button>
            <button 
              onClick={() => assessment && setStep("assessment")}
              disabled={!assessment}
              className={`hover:text-black transition-all disabled:opacity-30 disabled:cursor-not-allowed ${assessment ? "cursor-pointer" : ""} ${step === "assessment" ? "text-black underline underline-offset-8 decoration-2" : ""}`}
            >
              ASSESSMENT
            </button>
            <button 
              onClick={() => learningPlan && setStep("plan")}
              disabled={!learningPlan}
              className={`hover:text-black transition-all disabled:opacity-30 disabled:cursor-not-allowed ${learningPlan ? "cursor-pointer" : ""} ${step === "plan" ? "text-black underline underline-offset-8 decoration-2" : ""}`}
            >
              LEARNING PLAN
            </button>
          </div>

          {/* Mobile Menu Button */}
          <button 
            className="md:hidden p-2 text-black"
            onClick={() => setIsMenuOpen(!isMenuOpen)}
          >
            {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>

        {/* Mobile menu overlay */}
        <AnimatePresence>
          {isMenuOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="md:hidden border-t border-[#E5E5E5] bg-white overflow-hidden"
            >
              <div className="flex flex-col p-6 gap-4 text-sm font-bold text-[#9e9e9e]">
                <button 
                  onClick={() => {
                    setStep("input");
                    setIsMenuOpen(false);
                  }}
                  className={`text-left hover:text-black transition-all ${step === "input" ? "text-black" : ""}`}
                >
                  INPUT
                </button>
                <button 
                  onClick={() => {
                    if (assessment) {
                      setStep("assessment");
                      setIsMenuOpen(false);
                    }
                  }}
                  disabled={!assessment}
                  className={`text-left hover:text-black transition-all disabled:opacity-30 ${step === "assessment" ? "text-black" : ""}`}
                >
                  ASSESSMENT
                </button>
                <button 
                  onClick={() => {
                    if (learningPlan) {
                      setStep("plan");
                      setIsMenuOpen(false);
                    }
                  }}
                  disabled={!learningPlan}
                  className={`text-left hover:text-black transition-all disabled:opacity-30 ${step === "plan" ? "text-black" : ""}`}
                >
                  LEARNING PLAN
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-12">
        <AnimatePresence mode="wait">
          {step === "input" && (
            <motion.div
              key="input"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="grid grid-cols-1 lg:grid-cols-2 gap-12"
            >
              <div className="space-y-8">
                <div>
                  <h1 className="text-6xl font-black tracking-tighter mb-6 leading-tight">Calibrate your <br/><span className="text-gray-400">future edge.</span></h1>
                  <p className="text-[#9e9e9e] text-lg max-w-md font-medium leading-relaxed">
                    Synchronize your professional DNA with industry demands. We reveal the precise pivot points needed to accelerate your career trajectory.
                  </p>
                </div>

                <div className="space-y-4">
                  <div className="flex items-center gap-4 p-5 bg-white rounded-2xl border border-[#E5E5E5] hover:border-black transition-all shadow-sm group">
                    <div className="w-12 h-12 bg-gray-50 text-black rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform">
                      <Search size={22} />
                    </div>
                    <div>
                      <p className="font-bold text-black tracking-tight">Competency Audit</p>
                      <p className="text-sm text-[#9e9e9e]">High-fidelity mapping of your skill architecture.</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-4 p-5 bg-white rounded-2xl border border-[#E5E5E5] hover:border-black transition-all shadow-sm group">
                    <div className="w-12 h-12 bg-gray-50 text-black rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform">
                      <Map size={22} />
                    </div>
                    <div>
                      <p className="font-bold text-black tracking-tight">Evolution Blueprint</p>
                      <p className="text-sm text-[#9e9e9e]">A hyper-curated trajectory for rapid mastery.</p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="bg-white p-8 rounded-3xl border border-[#E5E5E5] shadow-xl space-y-6">
                  <div className="space-y-4">
                    <div className="flex flex-col gap-2 relative">
                      <div className="flex justify-between items-center">
                        <label className="text-xs font-bold uppercase tracking-widest text-[#9e9e9e]">Job Description</label>
                      </div>
                      <textarea
                        className={`w-full h-48 p-4 bg-white border ${jdError ? "border-red-500" : "border-[#E5E5E5]"} rounded-2xl outline-none focus:ring-1 focus:ring-black focus:border-black transition-all resize-none text-sm leading-relaxed`}
                        placeholder="Paste job details, requirements, and responsibilities here..."
                        value={jobDescription}
                        onChange={(e) => {
                          setJobDescription(e.target.value);
                          setJdError(null);
                          setAssessmentError(null);
                        }}
                      />
                      {jdError && <p className="text-red-500 text-[10px] font-bold mt-1 uppercase tracking-wider">{jdError}</p>}
                    </div>

                    <div className="flex flex-col gap-2 relative">
                      <div className="flex justify-between items-center">
                        <label className="text-xs font-bold uppercase tracking-widest text-[#9e9e9e]">Resume / Bio</label>
                      </div>
                      <textarea
                        className={`w-full h-48 p-4 bg-white border ${resumeError ? "border-red-500" : "border-[#E5E5E5]"} rounded-2xl outline-none focus:ring-1 focus:ring-black focus:border-black transition-all resize-none text-sm leading-relaxed`}
                        placeholder="Paste your resume content, experience, and skills here..."
                        value={resume}
                        onChange={(e) => {
                          setResume(e.target.value);
                          setResumeError(null);
                          setAssessmentError(null);
                        }}
                      />
                      {resumeError && <p className="text-red-500 text-[10px] font-bold mt-1 uppercase tracking-wider">{resumeError}</p>}
                    </div>
                  </div>

                {assessmentError && (
                  <p className="text-red-500 text-sm font-medium">{assessmentError}</p>
                )}

                <button
                  onClick={handleAssess}
                  disabled={isLoading}
                  className="w-full h-14 bg-black text-white rounded-xl font-semibold flex items-center justify-center gap-2 hover:bg-[#333] transition-colors disabled:opacity-50 disabled:cursor-not-allowed group"
                >
                  {isLoading ? (
                    <Loader2 className="animate-spin" />
                  ) : (
                    <>
                      Analyze Skills 
                      <ChevronRight size={20} className="group-hover:translate-x-1 transition-transform" />
                    </>
                  )}
                </button>
              </div>
            </motion.div>
          )}

          {step === "assessment" && assessment && (
            <motion.div
              key="assessment"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 1.05 }}
              className="space-y-12"
            >
              <div className="flex items-center justify-between">
                <button 
                  onClick={() => setStep("input")}
                  className="flex items-center gap-2 text-[#9e9e9e] hover:text-black transition-colors"
                >
                  <ArrowLeft size={20} />
                  Back to input
                </button>
                <div className="flex items-center gap-4">
                  <div className="hidden md:block text-right">
                    <p className="text-xs font-bold text-amber-600 uppercase tracking-widest">Next Step</p>
                    <p className="text-sm text-[#9e9e9e]">Generate roadmap to fix gaps</p>
                  </div>
                  <button
                    onClick={generatePlan}
                    disabled={isLoading}
                    className="px-8 py-3 bg-black text-white rounded-full font-bold flex items-center gap-2 hover:shadow-2xl transition-all hover:-translate-y-0.5 active:translate-y-0 active:scale-95"
                  >
                    {isLoading ? <Loader2 className="animate-spin" /> : (
                      <>
                        <Sparkles size={18} />
                        Architect My Growth
                      </>
                    )}
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
                {/* Match Card */}
                <div className="bg-white p-8 rounded-3xl border border-[#E5E5E5] shadow-sm flex flex-col items-center justify-center space-y-4">
                  <p className="text-[#9e9e9e] font-medium">Skill Match</p>
                  <div className="relative w-32 h-32 flex items-center justify-center">
                    <svg className="w-full h-full transform -rotate-90">
                      <circle
                        cx="64"
                        cy="64"
                        r="58"
                        stroke="currentColor"
                        strokeWidth="8"
                        fill="transparent"
                        className="text-gray-100"
                      />
                      <motion.circle
                        cx="64"
                        cy="64"
                        r="58"
                        stroke="currentColor"
                        strokeWidth="8"
                        fill="transparent"
                        strokeDasharray="364.4"
                        initial={{ strokeDashoffset: 364.4 }}
                        animate={{ strokeDashoffset: 364.4 - (364.4 * assessment.matchPercentage) / 100 }}
                        className="text-black"
                      />
                    </svg>
                    <span className="absolute text-4xl font-black">{assessment.matchPercentage}%</span>
                  </div>
                </div>

                {/* Summary Card */}
                <div className="md:col-span-2 bg-black text-white p-8 rounded-3xl shadow-2xl space-y-6 relative overflow-hidden group">
                  <div className="absolute top-0 right-0 p-8 opacity-10 group-hover:scale-110 transition-transform duration-500">
                    <Sparkles size={140} />
                  </div>
                  <div className="space-y-2">
                    <p className="text-[10px] font-black text-white/50 uppercase tracking-[0.2em]">Synthesis Engine Output</p>
                    <div className="h-0.5 w-12 bg-white/20"></div>
                  </div>
                  <p className="text-xl font-bold leading-tight tracking-tight relative z-10 selection:bg-white/20">
                    {assessment.summary}
                  </p>
                  <div className="flex items-center gap-2 text-xs font-bold text-white/40 uppercase tracking-widest">
                    <Logo size={14} />
                    Verified by Neural Core
                  </div>
                </div>

                {/* Stat Cards Column */}
                <div className="space-y-4">
                  <div className="bg-emerald-50 p-6 rounded-3xl border border-emerald-100 flex items-center justify-between">
                    <div>
                      <p className="text-3xl font-black text-emerald-950">{assessment.candidateSkills.length}</p>
                      <p className="text-xs font-bold uppercase tracking-widest text-emerald-700">Matched</p>
                    </div>
                    <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center text-emerald-600 shadow-sm">
                      <CheckCircle2 size={20} />
                    </div>
                  </div>
                  <div className="bg-amber-50 p-6 rounded-3xl border border-amber-100 flex items-center justify-between">
                    <div>
                      <p className="text-3xl font-black text-amber-950">{assessment.missingSkills.length}</p>
                      <p className="text-xs font-bold uppercase tracking-widest text-amber-700">Missing</p>
                    </div>
                    <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center text-amber-600 shadow-sm">
                      <XCircle size={20} />
                    </div>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
                <section className="space-y-6">
                  <h3 className="text-2xl font-bold">Current Skills</h3>
                  <div className="bg-white border border-[#E5E5E5] rounded-3xl overflow-hidden shadow-sm">
                    <table className="w-full">
                      <thead>
                        <tr className="bg-[#F9FAFB] border-b border-[#E5E5E5]">
                          <th className="text-left py-4 px-6 text-xs font-bold uppercase tracking-widest text-[#9e9e9e]">Skill</th>
                          <th className="text-left py-4 px-6 text-xs font-bold uppercase tracking-widest text-[#9e9e9e]">Proficiency</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#E5E5E5]">
                        {assessment.candidateSkills.map((item, i) => (
                          <tr key={i} className="hover:bg-gray-50 transition-colors">
                            <td className="py-4 px-6 font-medium">{item.skill}</td>
                            <td className="py-4 px-6">
                              {item.level !== "Not Specified" ? (
                                <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                                  item.level === "Advanced" ? "bg-emerald-100 text-emerald-700" :
                                  item.level === "Intermediate" ? "bg-blue-100 text-blue-700" :
                                  "bg-gray-100 text-gray-700"
                                }`}>
                                  {item.level}
                                </span>
                              ) : (
                                <span className="text-[#9e9e9e] text-xs font-medium italic">Unspecified</span>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </section>

                <section className="space-y-6">
                  <h3 className="text-2xl font-bold">Skills to Acquire</h3>
                  <div className="flex flex-wrap gap-3">
                    {assessment.missingSkills.map((skill, i) => (
                      <span 
                        key={i}
                        className="px-6 py-3 bg-white border border-[#E5E5E5] rounded-2xl font-medium shadow-sm hover:border-amber-400 hover:scale-105 transition-all cursor-default"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                </section>
              </div>
            </motion.div>
          )}

          {step === "plan" && learningPlan && (
            <motion.div
              key="plan"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-12"
            >
              <div className="flex items-center justify-between">
                <button 
                  onClick={() => setStep("assessment")}
                  className="flex items-center gap-2 text-[#9e9e9e] hover:text-black transition-colors"
                >
                  <ArrowLeft size={20} />
                  Back to assessment
                </button>
                <div className="flex items-center gap-3">
                  <span className="text-sm font-medium bg-indigo-100 text-indigo-700 px-4 py-2 rounded-full flex items-center gap-2">
                    <GraduationCap size={16} />
                    Ready to learn
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {learningPlan.map((step, i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.1 }}
                    className="bg-white p-6 rounded-3xl border border-[#E5E5E5] shadow-sm hover:shadow-md transition-shadow relative overflow-hidden group"
                  >
                    <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
                      <BookOpen size={64} />
                    </div>
                    
                    <div className="space-y-4 relative z-10">
                      <div className="flex justify-between items-start">
                        <h4 className="text-xl font-bold">{step.skill}</h4>
                        <div className="flex items-center gap-1 text-xs text-[#9e9e9e] font-semibold uppercase tracking-wider">
                          <Clock size={14} />
                          {step.estimatedTime}
                        </div>
                      </div>

                      <div className="space-y-3">
                        <p className="text-xs font-bold uppercase tracking-widest text-[#9e9e9e]">Resources</p>
                        <div className="space-y-2">
                          {step.resources.map((res, j) => (
                            <a
                              key={j}
                              href={res.url || "#"}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="flex items-center justify-between p-3 bg-[#F9FAFB] rounded-xl text-sm hover:bg-black hover:text-white transition-all group/res"
                            >
                              <div>
                                <p className="font-semibold">{res.name}</p>
                                <p className="text-xs opacity-60">{res.platform}</p>
                              </div>
                              <ExternalLink size={14} className="opacity-0 group-hover/res:opacity-100 transition-opacity" />
                            </a>
                          ))}
                        </div>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>

              <div className="bg-black text-white p-12 rounded-[3rem] text-center space-y-8 relative overflow-hidden">
                <div className="absolute inset-0 opacity-10 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')]"></div>
                <h2 className="text-5xl font-black tracking-tighter relative z-10">Forge your own logic.</h2>
                <p className="text-gray-400 max-w-xl mx-auto text-lg font-medium relative z-10">
                  This blueprint isn't just a list—it's your strategic advantage. Execute with precision and outpace the curve.
                </p>
                <div className="flex justify-center gap-8 relative z-10">
                  <div className="flex flex-col items-center">
                    <span className="text-2xl font-bold bg-white/10 px-6 py-2 rounded-2xl mb-1">
                      {learningPlan.length}
                    </span>
                    <span className="text-xs uppercase tracking-widest font-bold opacity-50">Skills</span>
                  </div>
                  <div className="w-px h-12 bg-white/10" />
                  <div className="flex flex-col items-center">
                    <span className="text-2xl font-bold bg-white/10 px-6 py-2 rounded-2xl mb-1 flex items-center gap-2">
                      <TrendingUp size={20} />
                      100%
                    </span>
                    <span className="text-xs uppercase tracking-widest font-bold opacity-50">Match Goal</span>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}
