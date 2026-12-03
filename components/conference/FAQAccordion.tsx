'use client'

import { useId, useState } from 'react'

interface FAQItem {
  question: string
  answer: string
}

interface FAQAccordionProps {
  items: FAQItem[]
}

export default function FAQAccordion({ items }: FAQAccordionProps) {
  const panelPrefix = useId()
  const [openIndex, setOpenIndex] = useState<number | null>(null)

  const toggle = (index: number) => {
    setOpenIndex(openIndex === index ? null : index)
  }

  if (!items || items.length === 0) {
    return (
      <div className="bg-gray-50 border border-gray-200 rounded-lg p-6 text-center text-gray-500">
        No FAQ items available.
      </div>
    )
  }

  return (
    <div className="space-y-2">
      {items.map((item, index) => (
        <div key={index} className="bg-white border border-gray-200 rounded-lg overflow-hidden">
          <button
            type="button"
            aria-expanded={openIndex === index}
            aria-controls={`${panelPrefix}-${index}`}
            onClick={() => toggle(index)}
            className="w-full px-6 py-4 text-left flex items-center justify-between hover:bg-gray-50 transition"
          >
            <span className="font-semibold text-gray-900 pr-4">{item.question}</span>
            <span aria-hidden="true" className={`text-gray-500 transition-transform flex-shrink-0 ${openIndex === index ? 'rotate-180' : ''}`}>
              ▼
            </span>
          </button>
          <div id={`${panelPrefix}-${index}`} hidden={openIndex !== index} className="px-6 py-4 bg-gray-50 border-t border-gray-200">
            <p className="text-gray-700 whitespace-pre-line">{item.answer}</p>
          </div>
        </div>
      ))}
    </div>
  )
}
