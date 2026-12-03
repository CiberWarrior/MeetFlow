'use client'

import { useMemo, useState } from 'react'
import { Plus, Trash2, Users, Mail, Building2, Globe, ArrowUp, ArrowDown, X } from 'lucide-react'
import type { Author } from '@/types/author'
import type { CustomRegistrationField } from '@/types/conference'
import { getAuthorAffiliations } from '@/lib/abstract-display'
import { getCountryOptions } from '@/lib/countries'

interface AuthorManagerProps {
  authors: Author[]
  onChange: (authors: Author[]) => void
  maxAuthors?: number // Optional, no limit if not provided
  customFields?: CustomRegistrationField[]
  showCustomFields?: boolean
}

export default function AuthorManager({
  authors,
  onChange,
  maxAuthors, // No default limit
  customFields = [],
  showCustomFields = false,
}: AuthorManagerProps) {
  const [expandedAuthor, setExpandedAuthor] = useState<number>(0)

  const addAuthor = () => {
    // No limit on number of authors
    if (maxAuthors && authors.length >= maxAuthors) {
      alert(`Maximum ${maxAuthors} authors allowed`)
      return
    }

    const newAuthor: Author = {
      firstName: '',
      lastName: '',
      email: '',
      affiliations: [''],
      country: '',
      city: '',
      orcid: '',
      isCorresponding: authors.length === 0, // First author is corresponding by default
      order: authors.length + 1,
      customFields: {},
    }

    onChange([...authors, newAuthor])
    setExpandedAuthor(authors.length)
  }

  const removeAuthor = (index: number) => {
    if (authors.length <= 1) {
      alert('At least one author is required')
      return
    }

    const updated = authors.filter((_, i) => i !== index)
    // Re-order remaining authors
    const reordered = updated.map((author, idx) => ({
      ...author,
      order: idx + 1,
    }))
    onChange(reordered)
    if (expandedAuthor === index) {
      setExpandedAuthor(0)
    }
  }

  const updateAuthor = (index: number, updates: Partial<Author>) => {
    const updated = [...authors]
    updated[index] = {
      ...updated[index],
      ...updates,
    }
    onChange(updated)
  }

  /** Raw rows for editing (may contain empty strings); always at least one row. */
  const editableAffiliations = (author: Author): string[] => {
    if (Array.isArray(author.affiliations) && author.affiliations.length > 0) {
      return author.affiliations
    }
    if (author.affiliation) return [author.affiliation]
    return ['']
  }

  const setAffiliations = (index: number, affiliations: string[]) => {
    updateAuthor(index, { affiliations, affiliation: undefined })
  }

  const updateAffiliation = (index: number, affIndex: number, value: string) => {
    const rows = [...editableAffiliations(authors[index])]
    rows[affIndex] = value
    setAffiliations(index, rows)
  }

  const addAffiliation = (index: number) => {
    setAffiliations(index, [...editableAffiliations(authors[index]), ''])
  }

  const removeAffiliation = (index: number, affIndex: number) => {
    const rows = editableAffiliations(authors[index]).filter((_, i) => i !== affIndex)
    setAffiliations(index, rows.length > 0 ? rows : [''])
  }

  /** Institutions already typed for other authors, offered as autocomplete suggestions. */
  const countryOptions = useMemo(() => getCountryOptions(), [])

  const affiliationSuggestions = useMemo(() => {
    const all = authors.flatMap((author) => getAuthorAffiliations(author))
    return Array.from(new Set(all)).sort((a, b) => a.localeCompare(b, 'hr'))
  }, [authors])

  const updateAuthorCustomField = (index: number, fieldName: string, value: any) => {
    const updated = [...authors]
    updated[index] = {
      ...updated[index],
      customFields: {
        ...updated[index].customFields,
        [fieldName]: value,
      },
    }
    onChange(updated)
  }

  const moveAuthor = (index: number, direction: 'up' | 'down') => {
    if (
      (direction === 'up' && index === 0) ||
      (direction === 'down' && index === authors.length - 1)
    ) {
      return
    }

    const newIndex = direction === 'up' ? index - 1 : index + 1
    const updated = [...authors]
    const temp = updated[index]
    updated[index] = updated[newIndex]
    updated[newIndex] = temp

    // Update order numbers
    const reordered = updated.map((author, idx) => ({
      ...author,
      order: idx + 1,
    }))

    onChange(reordered)
    setExpandedAuthor(newIndex)
  }

  const setCorrespondingAuthor = (index: number) => {
    const updated = authors.map((author, idx) => ({
      ...author,
      isCorresponding: idx === index,
    }))
    onChange(updated)
  }

  return (
    <div className="space-y-4">
      {/* Shared suggestions so co-authors from the same institution get identical spelling */}
      <datalist id="author-affiliation-suggestions">
        {affiliationSuggestions.map((suggestion) => (
          <option key={suggestion} value={suggestion} />
        ))}
      </datalist>

      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-indigo-100 rounded-lg">
            <Users className="w-5 h-5 text-indigo-700" />
          </div>
          <h3 className="text-xl font-bold text-slate-900">
            Autori ({authors.length})
          </h3>
        </div>
        <button
          type="button"
          onClick={addAuthor}
          className="group flex items-center gap-2 px-5 py-2.5 bg-indigo-700 text-white rounded-lg hover:bg-indigo-800 transition-all duration-200 shadow-none font-semibold"
        >
          <Plus className="w-5 h-5 group-hover:scale-110 transition-transform duration-200" />
          Dodaj autora
        </button>
      </div>

      {/* Author Cards */}
      <div className="space-y-3">
        {authors.map((author, index) => {
          const isExpanded = expandedAuthor === index
          const displayName = author.firstName || author.lastName
            ? `${author.firstName || ''} ${author.lastName || ''}`.trim()
            : `Autor ${index + 1}`
          const affiliationRows = editableAffiliations(author)
          const filledAffiliations = getAuthorAffiliations(author)

          return (
            <div
              key={index}
              className={`border rounded-lg transition-all ${
                isExpanded
                  ? 'border-purple-500 bg-white shadow-none'
                  : 'border-slate-200 bg-slate-50'
              }`}
            >
              {/* Header - Always visible */}
              <div
                className="flex items-center justify-between p-4 cursor-pointer hover:bg-slate-100 transition-colors rounded-t-lg"
                onClick={() => setExpandedAuthor(isExpanded ? -1 : index)}
              >
                <div className="flex items-center gap-3 flex-1 min-w-0">
                  <span className="flex-shrink-0 w-8 h-8 bg-indigo-100 text-indigo-800 rounded-full flex items-center justify-center text-sm font-bold">
                    {index + 1}
                  </span>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-slate-900 truncate">
                      {displayName}
                      {author.isCorresponding && (
                        <span className="ml-2 text-xs px-2 py-0.5 bg-indigo-100 text-indigo-700 rounded">
                          Glavni autor
                        </span>
                      )}
                    </p>
                    {author.email && (
                      <p className="text-xs text-slate-500 truncate">{author.email}</p>
                    )}
                    {filledAffiliations.length > 0 && (
                      <p className="text-xs text-slate-500 truncate">
                        {filledAffiliations.join(' · ')}
                      </p>
                    )}
                  </div>
                </div>
                
                <div className="flex items-center gap-2">
                  {/* Move buttons */}
                  <div className="flex flex-col gap-0.5">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation()
                        moveAuthor(index, 'up')
                      }}
                      disabled={index === 0}
                      className="p-1 text-slate-400 hover:text-indigo-700 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                      title="Pomjeri gore"
                    >
                      <ArrowUp className="w-3 h-3" />
                    </button>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation()
                        moveAuthor(index, 'down')
                      }}
                      disabled={index === authors.length - 1}
                      className="p-1 text-slate-400 hover:text-indigo-700 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                      title="Pomjeri dolje"
                    >
                      <ArrowDown className="w-3 h-3" />
                    </button>
                  </div>

                  {authors.length > 1 && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation()
                        removeAuthor(index)
                      }}
                      className="p-1.5 text-red-600 hover:text-red-700 hover:bg-red-50 rounded transition-colors"
                      title="Ukloni autora"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}

                  {/* Expand/collapse indicator */}
                  <svg
                    className={`w-5 h-5 text-slate-400 transition-transform ${
                      isExpanded ? 'rotate-180' : ''
                    }`}
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M19 9l-7 7-7-7"
                    />
                  </svg>
                </div>
              </div>

              {/* Expanded Content */}
              {isExpanded && (
                <div className="border-t border-slate-200 p-4 space-y-4 bg-white rounded-b-lg">
                  {/* Corresponding Author Checkbox */}
                  <div className="flex items-center gap-2 p-3 bg-indigo-50 border border-indigo-200 rounded-lg">
                    <input
                      type="checkbox"
                      id={`corresponding-${index}`}
                      checked={author.isCorresponding || false}
                      onChange={(e) => {
                        if (e.target.checked) {
                          setCorrespondingAuthor(index)
                        }
                      }}
                      className="w-4 h-4 text-indigo-700 rounded focus:ring-2 focus:ring-indigo-500"
                    />
                    <label
                      htmlFor={`corresponding-${index}`}
                      className="text-sm font-medium text-indigo-900 cursor-pointer flex-1"
                    >
                      Glavni autor (autor za korespondenciju)
                    </label>
                  </div>

                  {/* Basic Fields */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {/* First Name */}
                    <div>
                      <label className="block text-sm font-semibold text-slate-700 mb-2">
                        Ime <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="text"
                        value={author.firstName || ''}
                        onChange={(e) =>
                          updateAuthor(index, { firstName: e.target.value })
                        }
                        placeholder="Unesite ime"
                        required
                        className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all"
                      />
                    </div>

                    {/* Last Name */}
                    <div>
                      <label className="block text-sm font-semibold text-slate-700 mb-2">
                        Prezime <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="text"
                        value={author.lastName || ''}
                        onChange={(e) =>
                          updateAuthor(index, { lastName: e.target.value })
                        }
                        placeholder="Unesite prezime"
                        required
                        className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all"
                      />
                    </div>
                  </div>

                  {/* Email */}
                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-2">
                      <Mail className="w-4 h-4 inline mr-1" />
                      Email <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="email"
                      value={author.email || ''}
                      onChange={(e) => updateAuthor(index, { email: e.target.value })}
                      placeholder="autor@primjer.com"
                      required
                      className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all"
                    />
                  </div>

                  {/* Affiliations (one or more institutions) */}
                  <fieldset>
                    <legend className="block text-sm font-semibold text-slate-700 mb-2">
                      <Building2 className="w-4 h-4 inline mr-1" />
                      Institucija / Organizacija <span className="text-red-500">*</span>
                    </legend>
                    <p className="text-xs text-slate-500 mb-2">
                      Ako autor radi na više institucija, dodajte svaku kao zasebnu stavku.
                    </p>
                    <div className="space-y-2">
                      {affiliationRows.map((affiliation, affIndex) => (
                        <div key={affIndex} className="flex items-center gap-2">
                          <span className="flex-shrink-0 w-6 h-6 bg-indigo-50 text-indigo-800 rounded flex items-center justify-center text-xs font-semibold">
                            {affIndex + 1}
                          </span>
                          <input
                            type="text"
                            value={affiliation}
                            onChange={(e) =>
                              updateAffiliation(index, affIndex, e.target.value)
                            }
                            placeholder="Sveučilište, Institut ili Tvrtka"
                            required={affIndex === 0}
                            list="author-affiliation-suggestions"
                            aria-label={`Institucija ${affIndex + 1}`}
                            className="flex-1 min-w-0 px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all"
                          />
                          {affiliationRows.length > 1 && (
                            <button
                              type="button"
                              onClick={() => removeAffiliation(index, affIndex)}
                              className="flex-shrink-0 p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                              title="Ukloni instituciju"
                              aria-label={`Ukloni instituciju ${affIndex + 1}`}
                            >
                              <X className="w-4 h-4" />
                            </button>
                          )}
                        </div>
                      ))}
                    </div>
                    <button
                      type="button"
                      onClick={() => addAffiliation(index)}
                      className="mt-2 inline-flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium text-indigo-800 bg-indigo-50 border border-indigo-200 rounded-lg hover:bg-indigo-100 transition-colors"
                    >
                      <Plus className="w-4 h-4" />
                      Dodaj instituciju
                    </button>
                  </fieldset>

                  {/* Country and City */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {/* Country */}
                    <div>
                      <label className="block text-sm font-semibold text-slate-700 mb-2">
                        <Globe className="w-4 h-4 inline mr-1" />
                        Država
                      </label>
                      <select
                        value={author.country || ''}
                        onChange={(e) =>
                          updateAuthor(index, { country: e.target.value })
                        }
                        className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all bg-white"
                      >
                        <option value="">— Odaberite državu —</option>
                        {countryOptions.map((country) => (
                          <option key={country} value={country}>
                            {country}
                          </option>
                        ))}
                        {author.country &&
                          !countryOptions.includes(author.country) && (
                            <option value={author.country}>{author.country}</option>
                          )}
                      </select>
                    </div>

                    {/* City */}
                    <div>
                      <label className="block text-sm font-semibold text-slate-700 mb-2">
                        Grad
                      </label>
                      <input
                        type="text"
                        value={author.city || ''}
                        onChange={(e) =>
                          updateAuthor(index, { city: e.target.value })
                        }
                        placeholder="Zagreb, New York, itd."
                        className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all"
                      />
                    </div>
                  </div>


                  {/* Custom Fields (if enabled and available) */}
                  {showCustomFields && customFields.length > 0 && (
                    <div className="border-t pt-4 mt-4">
                      <h4 className="text-sm font-semibold text-slate-700 mb-3">
                        Dodatna polja
                      </h4>
                      <div className="space-y-3">
                        {customFields
                          .filter((field) => field.type !== 'separator')
                          .map((field) => (
                            <div key={field.id}>
                              <label className="block text-sm font-medium text-slate-700 mb-1">
                                {field.label}
                                {field.required && (
                                  <span className="text-red-500 ml-1">*</span>
                                )}
                              </label>
                              {field.description && (
                                <p className="text-xs text-slate-500 mb-2">
                                  {field.description}
                                </p>
                              )}
                              
                              {field.type === 'text' && (
                                <input
                                  type="text"
                                  value={author.customFields?.[field.name] || ''}
                                  onChange={(e) =>
                                    updateAuthorCustomField(
                                      index,
                                      field.name,
                                      e.target.value
                                    )
                                  }
                                  placeholder={field.placeholder}
                                  required={field.required}
                                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent text-sm"
                                />
                              )}

                              {field.type === 'textarea' && (
                                <textarea
                                  value={author.customFields?.[field.name] || ''}
                                  onChange={(e) =>
                                    updateAuthorCustomField(
                                      index,
                                      field.name,
                                      e.target.value
                                    )
                                  }
                                  placeholder={field.placeholder}
                                  required={field.required}
                                  rows={3}
                                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent text-sm resize-y"
                                />
                              )}

                              {field.type === 'select' && (
                                <select
                                  value={author.customFields?.[field.name] || ''}
                                  onChange={(e) =>
                                    updateAuthorCustomField(
                                      index,
                                      field.name,
                                      e.target.value
                                    )
                                  }
                                  required={field.required}
                                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent text-sm"
                                >
                                  <option value="">
                                    {field.placeholder || 'Odaberite...'}
                                  </option>
                                  {field.options?.map((option, idx) => (
                                    <option key={idx} value={option}>
                                      {option}
                                    </option>
                                  ))}
                                </select>
                              )}
                            </div>
                          ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          )
        })}
      </div>

      {authors.length === 0 && (
        <div className="text-center py-8 bg-slate-50 rounded-lg border-2 border-dashed border-slate-300">
          <Users className="w-12 h-12 text-slate-400 mx-auto mb-3" />
          <p className="text-slate-600 font-medium mb-2">
            Još nema dodanih autora
          </p>
          <p className="text-sm text-slate-500 mb-4">
            Kliknite "Dodaj autora" za dodavanje prvog autora
          </p>
        </div>
      )}
    </div>
  )
}
