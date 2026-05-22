// Layer: UI Component
// Purpose: Displays unanswered underwriting questions produced by the rules layer.
// Do not decide what questions are required or hide unknown values in this file.

import { AlertCircle } from "lucide-react"
import { SectionCard } from "./SectionCard"

type MissingQuestionsCardProps = {
  questions: string[]
}

export function MissingQuestionsCard({ questions }: MissingQuestionsCardProps) {
  return (
    <SectionCard title="Missing Questions" eyebrow={`${questions.length}`} tone="warning">
      <ul className="space-y-2">
        {questions.map((question) => (
          <li className="flex gap-2 text-sm leading-5 text-ink" key={question}>
            <AlertCircle className="mt-0.5 shrink-0 text-brand-primaryDark" size={15} aria-hidden="true" />
            <span>{question}</span>
          </li>
        ))}
      </ul>
    </SectionCard>
  )
}
