import { useRef, useState } from "react";
import Markdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { supabase } from "../lib/supabaseClient";

const markdownComponents = {
  table({ children }) {
    return (
      <div className="ai-table-scroll">
        <table>{children}</table>
      </div>
    );
  }
};

function AIAnswer({ question, onAnswerGenerated }) {
  const requestInProgress = useRef(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  async function generateAnswer(regenerate = false) {
    if (requestInProgress.current) return;

    if (
      regenerate &&
      !window.confirm("Replace the existing AI answer?")
    ) {
      return;
    }

    requestInProgress.current = true;
    setLoading(true);
    setMessage("");

    try {

      const { data, error } = await supabase.functions.invoke("swift-action", {
        body: {
          questionId: question.id,
          regenerate
        }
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

      onAnswerGenerated(question.id, data.answer);

      setMessage(
        data.cached
          ? "Loaded saved answer"
          : "AI answer generated and saved"
      );

    } catch (error) {

      const details = error instanceof Error ? error.message : "Please try again.";
      setMessage(`Could not ${regenerate ? "regenerate" : "generate"} the AI answer. ${details}`);

    } finally {

      requestInProgress.current = false;
      setLoading(false);
    }
  }

  return (

    <div className="ai-section">

      <h3>AI Answer</h3>

      {question.ai_answer ? (

        <div className="ai-answer">

          <Markdown remarkPlugins={[remarkGfm]} components={markdownComponents} skipHtml>
            {question.ai_answer}
          </Markdown>

        </div>

      ) : (

        <p>No AI answer generated yet.</p>

      )}

      <button
        className="ai-button"
        type="button"
        disabled={loading}

        onClick={() =>
          generateAnswer(Boolean(question.ai_answer))
        }
      >

        {loading
          ? "Generating..."
          : question.ai_answer
          ? "Regenerate AI Answer"
          : "Generate AI Answer"}

      </button>

      <p role="status">{loading ? "Generating AI answer…" : message}</p>

    </div>
  );
}

export default AIAnswer;
