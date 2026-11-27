import { useState, useEffect } from "react";
import { supabase } from "../lib/supabaseClient";

function loadCompanies() {
  return supabase.from("companies").select("*").order("interview_date", { ascending: false });
}

function Companies() {

  const [name, setName] = useState("");
  const [role, setRole] = useState("");
  const [date, setDate] = useState("");

  const [companies, setCompanies] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [message, setMessage] = useState("");
  const [saving, setSaving] = useState(false);

  async function fetchCompanies() {

    const { data, error } = await loadCompanies();

    if (error) {
      setMessage(error.message);
    } else {
      setCompanies(data);
    }
  }

  useEffect(() => {
    let current = true;
    async function load() {
      const { data, error } = await loadCompanies();
      if (!current) return;
      if (error) setMessage(error.message);
      else setCompanies(data);
    }
    load();
    return () => { current = false; };
  }, []);

  function resetForm() {

    setName("");
    setRole("");
    setDate("");
    setEditingId(null);
  }

  async function saveCompany(e) {

    e.preventDefault();

    if (!name.trim() || !role.trim() || !date) {
      setMessage("Please enter all details");
      return;
    }

    setSaving(true);
    setMessage("");

    const companyData = {
      name: name.trim(),
      role: role.trim(),
      interview_date: date
    };

    let result;

    if (editingId !== null) {

      result = await supabase
        .from("companies")
        .update(companyData)
        .eq("id", editingId)
        .select("id")
        .single();

    } else {

      result = await supabase
        .from("companies")
        .insert(companyData)
        .select("id")
        .single();
    }

    if (result.error) {

      setMessage(result.error.message);

    } else {

      setMessage(
        editingId !== null
          ? "Company updated successfully"
          : "Company added successfully"
      );

      resetForm();
      await fetchCompanies();
    }

    setSaving(false);
  }

  function editCompany(company) {

    setEditingId(company.id);
    setName(company.name);
    setRole(company.role);
    setDate(company.interview_date);
    setMessage("");
  }

  async function deleteCompany(id) {

    const confirmed = window.confirm(
      "Delete this company and all its interview questions?"
    );

    if (!confirmed) {
      return;
    }

    setSaving(true);

    const { error } = await supabase
      .from("companies")
      .delete()
      .eq("id", id)
      .select("id")
      .single();

    if (error) {

      setMessage(error.message);

    } else {

      setMessage("Company deleted successfully");

      if (editingId === id) {
        resetForm();
      }

      await fetchCompanies();
    }

    setSaving(false);
  }

  return (
    <div className="journal-page">
      <h1>Company Missions</h1>

      <div className="card">

        <h2>
          {editingId !== null
            ? "Edit Company"
            : "Add Company"}
        </h2>

        <form onSubmit={saveCompany}>

          <label htmlFor="company-name">Company name</label>
          <input id="company-name"
            placeholder="Company name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />

          <label htmlFor="company-role">Job role</label>
          <input id="company-role"
            placeholder="Job role"
            value={role}
            onChange={(e) => setRole(e.target.value)}
            required
          />

          <label htmlFor="company-date">Interview date</label>
          <input id="company-date"
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            required
          />

          <button type="submit" disabled={saving}>

            {saving
              ? "Saving..."
              : editingId !== null
                ? "Update Company"
                : "Add Company"}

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

        <h2>Mission dossiers ({companies.length})</h2>
        {companies.length === 0 && <p>No companies added yet.</p>}
        <div className="company-grid">

        {companies.map((company) => (

          <article className="company" key={company.id}>

            <h3>{company.name}</h3>

            <p>Role: {company.role}</p>

            <p>Date: {company.interview_date}</p>

            <div className="actions">

              <button
                onClick={() => editCompany(company)}
                disabled={saving}
              >
                Edit
              </button>

              <button
                className="delete-btn"
                onClick={() => deleteCompany(company.id)}
                disabled={saving}
              >
                Delete
              </button>

            </div>
          </article>
        ))}
        </div>

      </div>

    </div>
  );
}

export default Companies;