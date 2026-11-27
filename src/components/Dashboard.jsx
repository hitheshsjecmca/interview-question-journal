import { useEffect, useState } from "react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend } from "recharts";
import { supabase } from "../lib/supabaseClient";
import { Icon, Reactor } from "./Hud";

const metrics = [
  ["total_companies", "Total companies", "companies"],
  ["total_questions", "Total questions", "questions"],
  ["answered", "Answered", "check"],
  ["unanswered", "Unanswered", "clock"],
  ["ai_answered", "AI-generated answers", "intelligence"]
];

const chartTooltip = {
  contentStyle: { background: "#0d1b2a", border: "1px solid #265069", borderRadius: 6 },
  labelStyle: { color: "#e6f7ff" },
  itemStyle: { color: "#e6f7ff" },
  cursor: { fill: "#00d9ff12" }
};
const axis = { fill: "#a5bdcc", fontSize: 12 };
const answerColors = ["#00d9ff", "#007bff"];
const chartMargin = { top: 6, right: 12, bottom: 0, left: 0 };

function Counter({ value }) {
  const [count, setCount] = useState(value);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const start = performance.now();
    let frame;
    function tick(now) {
      const fraction = Math.min((now - start) / 560, 1);
      setCount(Math.round(value * (1 - (1 - fraction) ** 3)));
      if (fraction < 1) frame = requestAnimationFrame(tick);
    }
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [value]);

  return <strong className="metric-number">
    <span className="visually-hidden">{value}</span>
    <span aria-hidden="true">{count.toLocaleString()}</span>
  </strong>;
}

function Dashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [revision, setRevision] = useState(0);

  function refresh() {
    setLoading(true);
    setMessage("");
    setRevision(value => value + 1);
  }

  useEffect(() => {
    let current = true;
    async function load() {
      const { data, error } = await supabase.rpc("get_dashboard_stats");
      if (!current) return;
      if (error) setMessage(error.message);
      else setStats(data);
      setLoading(false);
    }
    load();
    return () => { current = false; };
  }, [revision]);

  if (loading) return <p className="card" role="status">Loading command center…</p>;
  if (message) return <div className="card"><p role="alert">{message}</p>
    <button onClick={refresh}>Try again</button></div>;
  if (!stats) return <p className="card">No statistics available.</p>;

  const progress = stats.total_questions ? Math.round(stats.answered / stats.total_questions * 100) : 0;
  const answerData = [
    { name: "Answered", value: stats.answered },
    { name: "Unanswered", value: stats.unanswered }
  ];

  return (
    <div className="dashboard">
      <section className="command-hero card" aria-labelledby="command-title">
        <div className="hero-content">
          <p className="eyebrow"><Icon name="dashboard" /> Interview analytics</p>
          <h1 id="command-title">Command<br className="hero-break" /> Center<span>.</span></h1>
          <p>Track your interview preparation across companies, topics, and answers.</p>
          <button className="secondary" onClick={refresh}><Icon name="refresh" /> Refresh data</button>
        </div>
        <div className="hero-progress">
          <div className="hero-reactor">
            <div className="reactor-crosshair" />
            <Reactor progress={progress} />
          </div>
          <h2>Preparation progress</h2>
          <div className="progress-container" role="progressbar" aria-label="Preparation progress"
            aria-valuenow={progress} aria-valuemin={0} aria-valuemax={100}>
            <div className="progress-fill" style={{ width: progress + "%" }} />
          </div>
          <p>{stats.answered} of {stats.total_questions} questions answered</p>
        </div>
      </section>

      <section className="stats-grid" aria-label="Interview statistics">
        {metrics.map(([key, label, icon]) => (
          <div className="stat-card" key={key}>
            <Icon name={icon} />
            <Counter key={stats[key]} value={Number(stats[key])} />
            <h2>{label}</h2>
          </div>
        ))}
      </section>

      <div className="dashboard-charts">
        <section className="card" aria-label="Topic distribution">
          <h2>Topic distribution</h2>
          {stats.topic_stats.length ? (
            <ResponsiveContainer width="100%" height={Math.max(220, stats.topic_stats.length * 32)}>
              <BarChart data={stats.topic_stats} layout="vertical" margin={chartMargin}>
                <CartesianGrid horizontal={false} stroke="#223b50" strokeDasharray="3 4" />
                <XAxis type="number" tick={axis} allowDecimals={false} />
                <YAxis type="category" dataKey="topic" tick={axis} width={104} interval={0} />
                <Tooltip {...chartTooltip} />
                <Bar dataKey="total" name="Questions" fill="#00d9ff" radius={[0, 3, 3, 0]} maxBarSize={13} isAnimationActive={false} />
              </BarChart>
            </ResponsiveContainer>
          ) : <p>No questions added yet.</p>}
        </section>

        <section className="card" aria-label="Answer distribution">
          <h2>Answer distribution</h2>
          {stats.total_questions ? (
            <ResponsiveContainer width="100%" height={250}>
              <PieChart>
                <Pie data={answerData} dataKey="value" nameKey="name" innerRadius={55}
                  outerRadius={83} stroke="#0d1b2a" isAnimationActive={false}>
                  {answerData.map((entry, index) => (
                    <Cell key={entry.name} fill={answerColors[index]} />
                  ))}
                </Pie>
                <Tooltip {...chartTooltip} />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          ) : <p>No questions available.</p>}
        </section>
      </div>

      <section className="card">
        <h2>Questions by company</h2>
        {stats.company_stats.length === 0 && <p>No companies available.</p>}
        <div className="company-grid">
          {stats.company_stats.map(company => (
            <article className="company" key={company.id}>
              <h3>{company.name}</h3>
              <p>{company.role}</p>
              <p>{company.interview_date}</p>
              <strong>{company.total} questions</strong>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}

export default Dashboard;
