import React from "react";
import {
  Activity,
  ArrowRight,
  BookOpen,
  Bot,
  Brain,
  CheckCircle2,
  ChevronDown,
  Clock3,
  Code2,
  Cpu,
  Gauge,
  Lightbulb,
  ListChecks,
  MessagesSquare,
  Play,
  RotateCcw,
  Send,
  Sparkles,
  Target,
  Trophy,
  Zap
} from "lucide-react";
import { useMemo, useState } from "react";

const languages = [
  "C", "C++", "C#", "Java", "Python", "JavaScript", "TypeScript", "Go",
  "Rust", "Kotlin", "Swift", "Ruby", "PHP", "R", "Scala", "Dart", "Perl",
  "Haskell", "Elixir", "Erlang", "F#", "Lua", "Julia", "Objective-C",
  "Groovy", "Clojure", "Nim", "Zig", "Crystal", "OCaml", "Racket",
  "Fortran", "Pascal", "VB.NET", "Bash"
];

const languageStarter = {
  Python: "def solve(nums, target):\n    seen = {}\n    for i, value in enumerate(nums):\n        need = target - value\n        if need in seen:\n            return [seen[need], i]\n        seen[value] = i\n    return []",
  "C++": "#include <bits/stdc++.h>\nusing namespace std;\n\nvector<int> solve(vector<int>& nums, int target) {\n    unordered_map<int, int> seen;\n    for (int i = 0; i < nums.size(); i++) {\n        int need = target - nums[i];\n        if (seen.count(need)) return {seen[need], i};\n        seen[nums[i]] = i;\n    }\n    return {};\n}",
  Java: "class Solution {\n    public int[] solve(int[] nums, int target) {\n        Map<Integer, Integer> seen = new HashMap<>();\n        for (int i = 0; i < nums.length; i++) {\n            int need = target - nums[i];\n            if (seen.containsKey(need)) return new int[] { seen.get(need), i };\n            seen.put(nums[i], i);\n        }\n        return new int[0];\n    }\n}",
  JavaScript: "function solve(nums, target) {\n  const seen = new Map();\n  for (let i = 0; i < nums.length; i++) {\n    const need = target - nums[i];\n    if (seen.has(need)) return [seen.get(need), i];\n    seen.set(nums[i], i);\n  }\n  return [];\n}"
};

const problems = [
  {
    title: "Two Sum Under Pressure",
    topic: "Hash Map",
    level: "Warm-up",
    time: "15 min",
    prompt: "Return the indices of two numbers that add up to a target. Exactly one valid answer exists.",
    examples: ["nums = [2,7,11,15], target = 9 -> [0,1]", "nums = [3,2,4], target = 6 -> [1,2]"],
    insight: "Trade the nested loop for memory. Store the complement you need and resolve the pair in one pass."
  },
  {
    title: "Longest Calm Segment",
    topic: "Sliding Window",
    level: "Core",
    time: "25 min",
    prompt: "Given a string, find the longest substring with at most k distinct characters.",
    examples: ["s = 'eceba', k = 2 -> 3", "s = 'aa', k = 1 -> 2"],
    insight: "Let the right pointer explore and only move the left pointer when the window violates the rule."
  },
  {
    title: "Minimum Ticket Cost",
    topic: "Dynamic Programming",
    level: "Stretch",
    time: "35 min",
    prompt: "Choose 1-day, 7-day, or 30-day passes to cover all travel days at minimum cost.",
    examples: ["days = [1,4,6,7,8,20], costs = [2,7,15] -> 11"],
    insight: "Model the decision at each travel day. Either buy today, or jump to the next uncovered day."
  }
];

const quickPrompts = [
  "Give me a hint without the full answer",
  "Explain the optimal approach",
  "Review my complexity",
  "What edge cases should I test?"
];

function coachReply(message, problem, language, code) {
  const lower = message.toLowerCase();
  if (lower.includes("hint")) {
    return `Hint for ${problem.title}: focus on the invariant. For ${problem.topic}, the important question is what must stay true after every loop step.`;
  }
  if (lower.includes("complex")) {
    return `For this solution in ${language}, aim for O(n) time. Your current code is ${code.length > 300 ? "detailed enough to review for loops and nested scans" : "still short, so first sketch the loop structure"}.`;
  }
  if (lower.includes("edge")) {
    return "Try these edge cases: smallest valid input, duplicate values, answer at the beginning, answer at the end, and values that look tempting but do not satisfy the condition.";
  }
  if (lower.includes("approach") || lower.includes("explain")) {
    return `${problem.topic} approach: define the state you need, update it once per element, and prove each element is processed a bounded number of times. Then translate that into ${language} idioms.`;
  }
  return `Good question. For ${problem.title}, I would first ask: what information do we wish we already had at each step? Answer that, then encode it cleanly in ${language}.`;
}

function scoreCode(code) {
  const hasLoop = /(for|while|map|reduce|foreach|range)/i.test(code);
  const hasReturn = /return|cout|print|console\.log|System\.out/i.test(code);
  const hasStructure = /map|dict|unordered_map|HashMap|set|vector|array|list/i.test(code);
  return Math.min(100, 35 + (hasLoop ? 25 : 0) + (hasReturn ? 20 : 0) + (hasStructure ? 20 : 0));
}

export default function App() {
  const [language, setLanguage] = useState("Python");
  const [problemIndex, setProblemIndex] = useState(0);
  const [code, setCode] = useState(languageStarter.Python);
  const [message, setMessage] = useState("");
  const [sessionMode, setSessionMode] = useState("Coach");
  const [messages, setMessages] = useState([
    {
      role: "coach",
      text: "Welcome. Pick a language, read the prompt, and ask for nudges when you get stuck. I will coach, not just dump answers."
    }
  ]);
  const [runResult, setRunResult] = useState(null);

  const problem = problems[problemIndex];
  const codeScore = useMemo(() => scoreCode(code), [code]);

  function selectLanguage(nextLanguage) {
    setLanguage(nextLanguage);
    setCode(languageStarter[nextLanguage] || `// ${nextLanguage} solution\n// Write your approach here.\n`);
  }

  function sendCoachMessage(text = message) {
    const trimmed = text.trim();
    if (!trimmed) return;
    const reply = coachReply(trimmed, problem, language, code);
    setMessages((current) => [
      ...current,
      { role: "student", text: trimmed },
      { role: "coach", text: reply }
    ]);
    setMessage("");
  }

  function runPracticeCheck() {
    const score = scoreCode(code);
    setRunResult({
      score,
      status: score >= 80 ? "Ready to submit" : score >= 60 ? "Close, needs edge testing" : "Needs more structure",
      note: score >= 80
        ? "The shape looks solid. Now walk through the sample by hand."
        : "Add the main loop, a clear return path, and the data structure that stores useful history."
    });
  }

  function resetSession() {
    setCode(languageStarter[language] || `// ${language} solution\n`);
    setRunResult(null);
    setMessages([
      { role: "coach", text: `Fresh start in ${language}. Tell me where you want the first nudge.` }
    ]);
  }

  return (
    <main className="app-shell">
      <header className="topbar">
        <div className="brand">
          <span className="brand-mark"><Brain size={22} /></span>
          <div>
            <h1>AI Competitive Coding Coach</h1>
            <p>Interactive practice across {languages.length}+ programming languages</p>
          </div>
        </div>

        <div className="top-actions">
          <label className="select-wrap" aria-label="Choose programming language">
            <Code2 size={18} />
            <select value={language} onChange={(event) => selectLanguage(event.target.value)}>
              {languages.map((item) => <option key={item}>{item}</option>)}
            </select>
            <ChevronDown size={17} />
          </label>
          <button className="icon-button" type="button" onClick={resetSession} aria-label="Reset session" title="Reset session">
            <RotateCcw size={18} />
          </button>
        </div>
      </header>

      <section className="metrics-strip">
        <Metric icon={<Trophy />} label="Rank Goal" value="Specialist" />
        <Metric icon={<Zap />} label="Daily Streak" value="7 days" />
        <Metric icon={<Gauge />} label="Code Signal" value={`${codeScore}%`} />
        <Metric icon={<Clock3 />} label="Session" value={problem.time} />
      </section>

      <section className="workspace">
        <aside className="problem-panel">
          <div className="panel-heading">
            <span><Target size={18} /> Practice Problem</span>
            <span className="pill">{problem.level}</span>
          </div>

          <div className="problem-switcher">
            {problems.map((item, index) => (
              <button
                key={item.title}
                type="button"
                className={index === problemIndex ? "active" : ""}
                onClick={() => setProblemIndex(index)}
              >
                {index + 1}
              </button>
            ))}
          </div>

          <h2>{problem.title}</h2>
          <p className="topic"><BookOpen size={16} /> {problem.topic}</p>
          <p className="prompt">{problem.prompt}</p>

          <div className="examples">
            <h3>Examples</h3>
            {problem.examples.map((example) => <code key={example}>{example}</code>)}
          </div>

          <div className="coach-card">
            <Lightbulb size={18} />
            <p>{problem.insight}</p>
          </div>
        </aside>

        <section className="editor-panel">
          <div className="panel-heading">
            <span><Cpu size={18} /> {language} Workspace</span>
            <div className="mode-tabs" role="tablist" aria-label="Session mode">
              {["Coach", "Contest", "Review"].map((mode) => (
                <button
                  key={mode}
                  type="button"
                  className={sessionMode === mode ? "active" : ""}
                  onClick={() => setSessionMode(mode)}
                >
                  {mode}
                </button>
              ))}
            </div>
          </div>

          <textarea
            className="code-editor"
            value={code}
            onChange={(event) => setCode(event.target.value)}
            spellCheck="false"
            aria-label="Code editor"
          />

          <div className="editor-footer">
            <div>
              <strong>{sessionMode} mode</strong>
              <span>{code.split("\n").length} lines written</span>
            </div>
            <button type="button" className="primary-button" onClick={runPracticeCheck}>
              <Play size={18} /> Run Practice Check
            </button>
          </div>

          {runResult && (
            <div className="result-panel">
              <CheckCircle2 size={20} />
              <div>
                <strong>{runResult.status}</strong>
                <p>{runResult.note}</p>
              </div>
              <span>{runResult.score}%</span>
            </div>
          )}
        </section>

        <aside className="coach-panel">
          <div className="panel-heading">
            <span><MessagesSquare size={18} /> Coach Chat</span>
            <span className="live-dot"><Activity size={14} /> Live</span>
          </div>

          <div className="chat-log">
            {messages.map((item, index) => (
              <div key={`${item.role}-${index}`} className={`chat-bubble ${item.role}`}>
                <span>{item.role === "coach" ? <Bot size={16} /> : <Sparkles size={16} />}</span>
                <p>{item.text}</p>
              </div>
            ))}
          </div>

          <div className="quick-prompts">
            {quickPrompts.map((prompt) => (
              <button key={prompt} type="button" onClick={() => sendCoachMessage(prompt)}>
                {prompt} <ArrowRight size={14} />
              </button>
            ))}
          </div>

          <form
            className="chat-input"
            onSubmit={(event) => {
              event.preventDefault();
              sendCoachMessage();
            }}
          >
            <input
              value={message}
              onChange={(event) => setMessage(event.target.value)}
              placeholder="Ask for a hint, proof, or edge cases"
              aria-label="Message the coach"
            />
            <button type="submit" aria-label="Send message" title="Send message">
              <Send size={18} />
            </button>
          </form>

          <div className="rubric">
            <h3><ListChecks size={17} /> Coach Checklist</h3>
            <ChecklistItem done={codeScore > 45} text="Readable function shape" />
            <ChecklistItem done={codeScore > 60} text="Main loop or recursion present" />
            <ChecklistItem done={codeScore > 75} text="Useful data structure chosen" />
            <ChecklistItem done={runResult?.score >= 80} text="Ready for hand trace" />
          </div>
        </aside>
      </section>
    </main>
  );
}

function Metric({ icon, label, value }) {
  return (
    <div className="metric">
      <span>{icon}</span>
      <div>
        <p>{label}</p>
        <strong>{value}</strong>
      </div>
    </div>
  );
}

function ChecklistItem({ done, text }) {
  return (
    <div className={done ? "check done" : "check"}>
      <CheckCircle2 size={16} />
      <span>{text}</span>
    </div>
  );
}
