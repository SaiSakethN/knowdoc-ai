import { useState } from 'react';
// shadcn/ui Collapsible (21st.dev, MIT): adapted with KnowDoc styling.
import * as Collapsible from '@radix-ui/react-collapsible';
import { ArrowLeft, BookOpen, FileText, GitCompareArrows, ShieldCheck } from 'lucide-react';
import './citation-demo.css';

const versions = [
  { id: 'v2', title: 'March 2026 (v2)', page: 4, limit: '$150', approval: 'team lead' },
  { id: 'v1', title: 'September 2025 (v1)', page: 3, limit: '$100', approval: 'department manager' },
] as const;

const questions = [
  { id: 'limit', label: 'What is the annual reimbursement limit?' },
  { id: 'approver', label: 'Who approves a reimbursement?' },
  { id: 'deadline', label: 'When is reimbursement paid?' },
] as const;
type Question = typeof questions[number]['id'];

export function CitationDemo() {
  const [versionId, setVersionId] = useState<typeof versions[number]['id']>('v2');
  const [question, setQuestion] = useState<Question>('limit');
  const [sourceOpen, setSourceOpen] = useState(false);
  const version = versions.find(v => v.id === versionId) ?? versions[0];
  const answered = question !== 'deadline';
  const quote = question === 'limit'
    ? `Employees may claim up to ${version.limit} per calendar year for eligible learning materials.`
    : `Requests must be approved by the employee’s ${version.approval} before reimbursement.`;
  const answer = question === 'limit' ? `Up to ${version.limit} per calendar year.`
    : question === 'approver' ? `The employee’s ${version.approval} approves the request.`
    : 'The selected policy does not specify when reimbursement is paid.';

  return <main className="citation-demo">
    <header className="citation-demo-header">
      <a className="citation-demo-back" href="./"><ArrowLeft size={16} aria-hidden="true"/> Back to KnowDoc AI</a>
      <span className="citation-demo-pill"><ShieldCheck size={15} aria-hidden="true"/> No account or upload</span>
    </header>
    <section className="citation-demo-hero" aria-labelledby="citation-demo-title">
      <span className="eyebrow">KNOWDOC AI / INTERACTIVE SAMPLE</span>
      <h1 id="citation-demo-title">Follow the answer to its source.</h1>
      <p>Ask a sample question, open the cited passage, then switch document versions to see what changes.</p>
    </section>
    <div className="citation-demo-grid">
      <section className="citation-demo-card" aria-labelledby="citation-question-heading">
        <h2 id="citation-question-heading"><FileText size={19} aria-hidden="true"/> Learning Reimbursement Policy</h2>
        <label className="citation-demo-version"><GitCompareArrows size={17} aria-hidden="true"/> Source version
          <select value={versionId} onChange={event => {
            const selected = versions.find(v => v.id === event.currentTarget.value);
            if (selected) setVersionId(selected.id);
          }}>
            {versions.map(v => <option key={v.id} value={v.id}>{v.title}</option>)}
          </select>
        </label>
        <p className="citation-demo-label" id="citation-question-label">Example questions</p>
        <div className="citation-demo-questions" role="group" aria-labelledby="citation-question-label">
          {questions.map(q => <button key={q.id} type="button" aria-pressed={question === q.id} onClick={() => {
            if (question !== q.id) {
              setQuestion(q.id);
              setSourceOpen(false);
            }
          }}>{q.label}</button>)}
        </div>
      </section>
      <section className="citation-demo-card citation-demo-response" aria-labelledby="citation-answer-heading">
        <h2 id="citation-answer-heading"><BookOpen size={19} aria-hidden="true"/> Sample answer</h2>
        <div role="status">
          <span className={answered ? 'citation-demo-pill' : 'citation-demo-pill warning'}>
            {answered ? 'Supported by the selected passage' : 'Insufficient evidence'}
          </span>
          <p className="citation-demo-answer">{answer}</p>
        </div>
        {answered && <Collapsible.Root open={sourceOpen} onOpenChange={setSourceOpen}>
          <Collapsible.Trigger className="citation-demo-source">
            {sourceOpen ? 'Hide source passage' : 'Open source passage'} · Page {version.page}
          </Collapsible.Trigger>
          <Collapsible.Content className="citation-demo-evidence">
            <p>{version.title} · Page {version.page} · Reimbursement</p>
            <blockquote>{quote}</blockquote>
          </Collapsible.Content>
        </Collapsible.Root>}
      </section>
    </div>
    <p className="citation-demo-footnote"><strong>Illustration only.</strong> This fictional policy and its prewritten answers stay in your browser. No retrieval, model, database, or document upload is used in this sample. Sign in to work with your own sources.</p>
  </main>;
}
