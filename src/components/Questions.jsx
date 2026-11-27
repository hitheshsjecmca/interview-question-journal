import { useState, useEffect, useCallback } from "react";
import { supabase } from "../lib/supabaseClient";
import AIAnswer from "./AIAnswer";

const topics = [
  "Java",
  "Python",
  "DBMS",
  "SQL",
  "DSA",
  "React",
  "Computer Networks",
  "Operating Systems",
  "Software Engineering",
  "Web Development",
  "Aptitude",
  "HR",
  "Other"
];

function listCompanies() {
  return supabase.from("companies").select("id, name, role, interview_date").order("name");
}

function listQuestions(keyword, selectedCompany, selectedTopic, sortOrder) {
  let query = supabase
    .from("questions")
    .select("*, companies(name, role)");

  if (keyword.trim()) {

    query = query.ilike(
      "question",
      `%${keyword.trim()}%`
    );
  }

  if (selectedCompany) {

    query = query.eq(
      "company_id",
      selectedCompany
    );
  }

  if (selectedTopic) {

    query = query.eq(
      "topic",
      selectedTopic
    );
  }

  query = query.order("created_at", {
    ascending: sortOrder === "oldest"
  });

  return query;
}

function Questions({ intelligenceOnly = false }) {

  const [companies, setCompanies] = useState([]);
  const [questions, setQuestions] = useState([]);

  const [companyId, setCompanyId] = useState("");
  const [question, setQuestion] = useState("");
  const [topic, setTopic] = useState("");
  const [myAnswer, setMyAnswer] = useState("");

  const [editingId, setEditingId] = useState(null);

  const [search, setSearch] = useState("");
  const [filterCompany, setFilterCompany] = useState("");
  const [filterTopic, setFilterTopic] = useState("");
  const [sort, setSort] = useState("newest");

  const [message, setMessage] = useState("");
  const [saving, setSaving] = useState(false);

  const updateAIAnswer = useCallback((id, answer) => {
    setQuestions(previousQuestions =>
      previousQuestions.map(q =>
        q.id === id ? { ...q, ai_answer: answer } : q
      )
    );
  }, []);

  async function fetchQuestions(keyword, selectedCompany, selectedTopic, sortOrder) {
    const { data, error } = await listQuestions(keyword, selectedCompany, selectedTopic, sortOrder);
    if (error) setMessage(error.message);
    else setQuestions(data);
  }

  useEffect(() => {
    let current = true;
    async function load() {
      const [companyResult, questionResult] = await Promise.all([
        listCompanies(),
        listQuestions("", "", "", "newest")
      ]);
      if (!current) return;
      if (companyResult.error) setMessage(companyResult.error.message);
      else setCompanies(companyResult.data);
      if (questionResult.error) setMessage(questionResult.error.message);
      else setQuestions(questionResult.data);
    }
    load();
    return () => { current = false; };
  }, []);

  function resetForm() {

    setCompanyId("");
    setQuestion("");
    setTopic("");
    setMyAnswer("");
    setEditingId(null);
  }

  async function saveQuestion(e) {

    e.preventDefault();

    if (!companyId || !question.trim() || !topic) {

      setMessage("Please enter all required fields");
      return;
    }

    setSaving(true);
    setMessage("");

    const questionData = {

      company_id: companyId,
      question: question.trim(),
      topic: topic,
      my_answer: myAnswer.trim() || null
    };

    let result;

    if (editingId !== null) {

      result = await supabase
        .from("questions")
        .update(questionData)
        .eq("id", editingId)
        .select("id")
        .single();

    } else {

      result = await supabase
        .from("questions")
        .insert(questionData)
        .select("id")
        .single();
    }

    if (result.error) {

      setMessage(result.error.message);

    } else {

      setMessage(
        editingId !== null
          ? "Question updated successfully"
          : "Question added successfully"
      );

      resetForm();
      await fetchQuestions(search, filterCompany, filterTopic, sort);
    }

    setSaving(false);
  }

  function editQuestion(q) {

    setEditingId(q.id);
    setCompanyId(q.company_id);
    setQuestion(q.question);
    setTopic(q.topic);
    setMyAnswer(q.my_answer || "");
  }

  async function deleteQuestion(id) {

    if (!window.confirm("Delete this question?")) {
      return;
    }

    setSaving(true);

    const { error } = await supabase
      .from("questions")
      .delete()
      .eq("id", id)
      .select("id")
      .single();

    if (error) {

      setMessage(error.message);

    } else {

      setMessage("Question deleted successfully");

      if (editingId === id) {
        resetForm();
      }

      await fetchQuestions(search, filterCompany, filterTopic, sort);
    }

    setSaving(false);
  }

  async function applyFilters(e) {

    e.preventDefault();

    setSaving(true);
    setMessage("");

    await fetchQuestions(search, filterCompany, filterTopic, sort);

    setSaving(false);
  }

  async function clearFilters() {

    setSearch("");
    setFilterCompany("");
    setFilterTopic("");
    setSort("newest");

    setSaving(true);
    setMessage("");

    await fetchQuestions("", "", "", "newest");

    setSaving(false);
  }

  return (
    <div className="journal-page">
      <h1>{intelligenceOnly ? "I.R.I.S. Intelligence" : "Question Vault"}</h1>

      <div className="card" hidden={intelligenceOnly}>

        <h2>
          {editingId !== null
            ? "Edit Question"
            : "Add Interview Question"}
        </h2>

        <form onSubmit={saveQuestion}>

          <label htmlFor="question-company">Select Company</label>

          <select id="question-company"
            value={companyId}
            onChange={(e) => setCompanyId(e.target.value)}
            required
          >

            <option value="">Select company</option>

            {companies.map((c) => (

              <option key={c.id} value={c.id}>
                {c.name} - {c.role} ({c.interview_date})
              </option>

            ))}

          </select>

          <label htmlFor="question-text">Question</label>

          <textarea id="question-text"
            placeholder="Enter question"
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            required
          />

          <label htmlFor="question-topic">Topic</label>

          <select id="question-topic"
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            required
          >

            <option value="">Select topic</option>

            {topics.map((t) => (

              <option key={t} value={t}>
                {t}
              </option>

            ))}

          </select>

          <label htmlFor="question-answer">Operator response</label>

          <textarea id="question-answer"
            placeholder="Enter your answer"
            value={myAnswer}
            onChange={(e) => setMyAnswer(e.target.value)}
          />

          <button
            type="submit"
            disabled={saving || companies.length === 0}
          >

            {saving
              ? "Please wait..."
              : editingId !== null
                ? "Update Question"
                : "Add Question"}

          </button>

          {editingId !== null && (

            <button
              type="button"
              className="cancel-btn"
              onClick={resetForm}
              disabled={saving}
            >
              Cancel
            </button>

          )}

        </form>

        <p className="feedback" role="status">{message}</p>

      </div>

      <div className="card">

        <h2>Search and Filters</h2>

        <form className="filter-form" onSubmit={applyFilters}>

          <input
            placeholder="Search questions..."
            aria-label="Search questions"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

          <select
            aria-label="Filter by company"
            value={filterCompany}
            onChange={(e) => setFilterCompany(e.target.value)}
          >

            <option value="">All companies</option>

            {companies.map((c) => (

              <option key={c.id} value={c.id}>
                {c.name} - {c.role} ({c.interview_date})
              </option>

            ))}

          </select>

          <select
            aria-label="Filter by topic"
            value={filterTopic}
            onChange={(e) => setFilterTopic(e.target.value)}
          >

            <option value="">All topics</option>

            {topics.map((t) => (

              <option key={t} value={t}>
                {t}
              </option>

            ))}

          </select>

          <select
            aria-label="Sort questions"
            value={sort}
            onChange={(e) => setSort(e.target.value)}
          >

            <option value="newest">Newest first</option>
            <option value="oldest">Oldest first</option>

          </select>

          <button type="submit" disabled={saving}>
            Apply Filters
          </button>

          <button
            type="button"
            className="cancel-btn"
            onClick={clearFilters}
            disabled={saving}
          >
            Clear Filters
          </button>

        </form>

      </div>

      <div className="card">

        <h2>{intelligenceOnly ? "Questions for analysis" : "Saved questions"} ({questions.length})</h2>

        {questions.length === 0 && (
          <p>No matching questions found.</p>
        )}

        {questions.map((q) => (

          <article className="question-card" key={q.id}>
            <div className="record-tags">
              <span className="badge">{q.topic}</span>
              <span className={q.my_answer?.trim() ? "badge answered" : "badge unanswered"}>
                {q.my_answer?.trim() ? "Answered" : "Unanswered"}
              </span>
            </div>
            <h3>{q.question}</h3>
            <p className="record-meta">{[q.companies?.name, q.companies?.role].filter(Boolean).join(" / ")}</p>

            <div className="answer-grid">
              <section className="personal-answer">
                <h4>Operator response</h4>
                <p>{q.my_answer || "No operator response recorded."}</p>
              </section>
              <AIAnswer question={q} onAnswerGenerated={updateAIAnswer} />
            </div>

            <p className="record-meta">Created {new Date(q.created_at).toLocaleDateString()}</p>
            <div className="actions" hidden={intelligenceOnly}>

              <button
                onClick={() => editQuestion(q)}
                disabled={saving}
              >
                Edit
              </button>

              <button
                className="delete-btn"
                onClick={() => deleteQuestion(q.id)}
                disabled={saving}
              >
                Delete
              </button>

            </div>
          </article>
        ))}

      </div>

    </div>
  );
}

export default Questions;
