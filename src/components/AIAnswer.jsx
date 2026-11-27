import { useEffect, useState, useSyncExternalStore } from "react";
import Markdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { Icon, IrisLogo } from "./Hud";
import { supabase } from "../lib/supabaseClient";

const markdownComponents = {
  table({ children }) {
    return (
      <div className="ai-table-scroll" role="region" aria-label="Intelligence report table" tabIndex={0}>
        <table>{children}</table>
      </div>
    );
  },
  pre({ children }) {
    return <pre tabIndex={0} aria-label="Intelligence report code sample">{children}</pre>;
  }
};

const pendingAnswers = new Map();
const requestListeners = new Set();

function subscribeToRequests(listener) {
  requestListeners.add(listener);
  return () => requestListeners.delete(listener);
}

function notifyRequestListeners() {
  requestListeners.forEach(listener => listener());
}

async function requestAnswer(questionId, regenerate) {
  try {
    const { data, error } = await supabase.functions.invoke("swift-action", {
      body: { questionId, regenerate }
    });

    if (error) {
      let details;
      try {
        details = await error.context?.json?.();
      } catch {
        details = null;
      }
      throw new Error(details?.error || error.message);
    }

    if (typeof data?.answer !== "string" || !data.answer.trim()) {
      throw new Error("No AI answer received.");
    }

    return {
      answer: data.answer,
      message: data.cached ? "Saved intelligence report loaded" : "Intelligence report saved"
    };
  } catch (error) {
    const details = error instanceof Error ? error.message : "Please try again.";
    return {
      message: `Could not ${regenerate ? "regenerate" : "generate"} the AI answer. ${details}`
    };
  }
}

function AIAnswer({ question, onAnswerGenerated }) {
  const { id, ai_answer: answer } = question;
  const [message, setMessage] = useState("");
  const pending = useSyncExternalStore(subscribeToRequests, () => pendingAnswers.get(id));
  const loading = Boolean(pending);

  useEffect(() => {
    if (!pending) return;
    let current = true;
    pending.then(result => {
      if (!current) return;
      if (result.answer) onAnswerGenerated(id, result.answer);
      setMessage(result.message);
    });
    return () => { current = false; };
  }, [id, onAnswerGenerated, pending]);

  function generateAnswer() {
    if (pendingAnswers.has(id)) return;
    const regenerate = Boolean(answer);
    if (regenerate && !window.confirm("Replace the existing AI answer?")) return;

    const request = requestAnswer(id, regenerate);
    pendingAnswers.set(id, request);
    notifyRequestListeners();
    request.then(() => queueMicrotask(() => {
      pendingAnswers.delete(id);
      notifyRequestListeners();
    }));
  }

  return (

    <section className="ai-section">

      <h4><Icon name="intelligence" /> I.R.I.S. intelligence report</h4>

      {question.ai_answer ? (

        <div className="ai-answer">

          <Markdown remarkPlugins={[remarkGfm]} components={markdownComponents} skipHtml>
            {question.ai_answer}
          </Markdown>

        </div>

      ) : (

        <p>No intelligence report yet.</p>

      )}

      <button
        className="ai-button"
        type="button"
        disabled={loading}

        onClick={generateAnswer}
      >

        {loading && <IrisLogo />}
        {loading
          ? "I.R.I.S. analyzing question"
          : question.ai_answer
          ? "Reanalyze"
          : "Ask I.R.I.S."}

      </button>

      <p className="feedback" role="status">{loading ? "I.R.I.S. analyzing question" : message}</p>

    </section>
  );
}

export default AIAnswer;
