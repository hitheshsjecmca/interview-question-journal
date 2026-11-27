import { useState, useEffect } from "react";

import { supabase } from "../lib/supabaseClient";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend
} from "recharts";

function Dashboard() {

  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");

  async function fetchDashboard() {

    setLoading(true);
    setMessage("");

    const { data, error } = await supabase
      .rpc("get_dashboard_stats");

    if (error) {

      setMessage(error.message);

    } else {

      setStats(data);

    }

    setLoading(false);
  }

  useEffect(() => {

    fetchDashboard();

  }, []);

  if (loading) {
    return <p>Loading dashboard...</p>;
  }

  if (message) {
    return (
      <div className="card">
        <p>{message}</p>

        <button onClick={fetchDashboard}>
          Try Again
        </button>
      </div>
    );
  }

  if (!stats) {
    return <p>No statistics available.</p>;
  }

  const progress = stats.total_questions === 0
    ? 0
    : Math.round(
        stats.answered /
        stats.total_questions * 100
      );

  const answerData = [
    {
      name: "Answered",
      value: stats.answered
    },
    {
      name: "Unanswered",
      value: stats.unanswered
    }
  ];

  const COLORS = [
    "#16a34a",
    "#f59e0b"
  ];

  return (
    <div>

      <div className="dashboard-header">

        <h2>Interview Analytics</h2>

        <button onClick={fetchDashboard}>
          Refresh
        </button>

      </div>

      <div className="stats-grid">

        <div className="stat-card">
          <h3>Total Companies</h3>
          <h1>{stats.total_companies}</h1>
        </div>

        <div className="stat-card">
          <h3>Total Questions</h3>
          <h1>{stats.total_questions}</h1>
        </div>

        <div className="stat-card">
          <h3>Answered</h3>
          <h1>{stats.answered}</h1>
        </div>

        <div className="stat-card">
          <h3>Unanswered</h3>
          <h1>{stats.unanswered}</h1>
        </div>

        <div className="stat-card">
          <h3>AI Answered</h3>
          <h1>{stats.ai_answered}</h1>
        </div>

      </div>

      <div className="card">

        <h2>Preparation Progress</h2>

        <h1>{progress}%</h1>

        <div className="progress-container">

          <div
            className="progress-fill"
            style={{ width: `${progress}%` }}
          />

        </div>

        <p>
          {stats.answered} of {stats.total_questions}
          {" "}questions answered
        </p>

      </div>

      <div className="card">

        <h2>Most Frequently Asked Topics</h2>

        {stats.topic_stats.length === 0 ? (

          <p>No questions added yet.</p>

        ) : (

          <ResponsiveContainer
            width="100%"
            height={300}
          >

            <BarChart data={stats.topic_stats}>

              <CartesianGrid strokeDasharray="3 3" />

              <XAxis dataKey="topic" />

              <YAxis allowDecimals={false} />

              <Tooltip />

              <Bar
                dataKey="total"
                name="Questions"
                fill="#2563eb"
              />

            </BarChart>

          </ResponsiveContainer>

        )}

      </div>

      <div className="card">

        <h2>Answer Distribution</h2>

        {stats.total_questions === 0 ? (

          <p>No questions available.</p>

        ) : (

          <ResponsiveContainer
            width="100%"
            height={300}
          >

            <PieChart>

              <Pie
                data={answerData}
                dataKey="value"
                nameKey="name"
                outerRadius={100}
                label
              >

                {answerData.map((entry, index) => (

                  <Cell
                    key={entry.name}
                    fill={COLORS[index]}
                  />

                ))}

              </Pie>

              <Tooltip />

              <Legend />

            </PieChart>

          </ResponsiveContainer>

        )}

      </div>

      <div className="card">

        <h2>Questions by Company</h2>

        {stats.company_stats.length === 0 && (
          <p>No companies available.</p>
        )}

        {stats.company_stats.map((company) => (

          <div
            className="company"
            key={company.id}
          >

            <h3>{company.name}</h3>

            <p>{company.role}</p>

            <p>Date: {company.interview_date}</p>

            <p>Total questions: {company.total}</p>

          </div>

        ))}

      </div>

    </div>
  );
}

export default Dashboard;