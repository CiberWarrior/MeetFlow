'use client'

import { useState, useEffect } from 'react'
import { useTranslations } from 'next-intl'
import { useAuth } from '@/contexts/AuthContext'
import { useRouter } from 'next/navigation'
import {
  UserPlus,
  Mail,
  User,
  Phone,
  Building2,
  ArrowLeft,
  CheckCircle,
  AlertCircle
} from 'lucide-react'
import Link from 'next/link'

interface Conference {
  id: string
  name: string
}

export default function NewUserPage() {
  const router = useRouter()
  const t = useTranslations('admin.users')
  const c = useTranslations('admin.common')
  const { isSuperAdmin, loading: authLoading } = useAuth()
  
  // Form state
  const [email, setEmail] = useState('')
  const [fullName, setFullName] = useState('')
  const [phone, setPhone] = useState('')
  const [organization, setOrganization] = useState('')
  
  // Conferences and permissions
  const [conferences, setConferences] = useState<Conference[]>([])
  const [selectedConferences, setSelectedConferences] = useState<string[]>([])
  const [abstractAccess, setAbstractAccess] = useState<Record<string, boolean>>({})
  const [permissions, setPermissions] = useState({
    can_view_registrations: true,
    can_export_data: true,
    can_manage_payments: true,
    can_manage_abstracts: false,
    can_check_in: true,
    can_generate_certificates: true,
    can_edit_conference: false,
    can_delete_data: false,
    can_manage_registration_form: true,
    can_view_all_registrations: true,
    can_view_analytics: true,
  })
  
  // UI state
  const [loading, setLoading] = useState(false)
  const [loadingConferences, setLoadingConferences] = useState(true)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)
  const [successMessageKey, setSuccessMessageKey] = useState<'userCreatedMessage' | 'activationResent'>('userCreatedMessage')

  useEffect(() => {
    if (!authLoading && !isSuperAdmin) {
      router.push('/admin')
    } else if (isSuperAdmin) {
      loadConferences()
    }
  }, [isSuperAdmin, authLoading, router])

  const loadConferences = async () => {
    try {
      const response = await fetch('/api/admin/conferences')
      const data = await response.json()

      if (response.ok) {
        setConferences(data.conferences || [])
      }
    } catch (error) {
      console.error('Error loading conferences:', error)
    } finally {
      setLoadingConferences(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    // Validation
    if (!email || !fullName) {
      setError(t('validationRequired'))
      setLoading(false)
      return
    }

    if (selectedConferences.length === 0) {
      setError(t('validationSelectConference'))
      setLoading(false)
      return
    }

    try {
      const response = await fetch('/api/admin/users', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email,
          full_name: fullName,
          phone: phone || undefined,
          organization: organization || undefined,
          role: 'conference_admin',
          conference_ids: selectedConferences,
          conference_access: selectedConferences.map((conferenceId) => ({
            conference_id: conferenceId,
            can_manage_abstracts: abstractAccess[conferenceId] === true,
          })),
          permissions
        }),
      })

      const data = await response.json()

      if (response.ok && data.already_exists && !data.resent) {
        setError(t('accountAlreadyExists'))
        setLoading(false)
      } else if (response.ok && data.activation_email_sent === false) {
        setError(t('activationEmailFailed'))
        setLoading(false)
      } else if (response.ok) {
        setSuccessMessageKey(data.resent ? 'activationResent' : 'userCreatedMessage')
        setSuccess(true)
        setTimeout(() => {
          router.push('/admin/users')
        }, 2000)
      } else {
        setError(data.error || t('createFailed'))
        setLoading(false)
      }
    } catch (error) {
      setError(t('errorGeneric'))
      setLoading(false)
    }
  }

  const toggleConference = (conferenceId: string) => {
    setSelectedConferences(prev =>
      prev.includes(conferenceId)
        ? prev.filter(id => id !== conferenceId)
        : [...prev, conferenceId]
    )
    setAbstractAccess((prev) =>
      conferenceId in prev ? prev : { ...prev, [conferenceId]: false }
    )
  }

  const togglePermission = (key: keyof typeof permissions) => {
    setPermissions(prev => ({
      ...prev,
      [key]: !prev[key]
    }))
  }

  if (authLoading || loadingConferences) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-indigo-700 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-slate-600">{t('loading')}</p>
        </div>
      </div>
    )
  }

  if (!isSuperAdmin) {
    return null
  }

  if (success) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center max-w-md">
          <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <CheckCircle className="w-10 h-10 text-green-600" />
          </div>
          <h2 className="text-2xl font-bold text-slate-900 mb-3">{t('userCreatedSuccess')}</h2>
          <p className="text-slate-600 mb-6">
            {t(successMessageKey)}
          </p>
          <p className="text-sm text-slate-500">{t('redirectingToUsers')}</p>
        </div>
      </div>
    )
  }

  return (
    <div>
      {/* Header */}
      <div className="mb-8">
        <Link
          href="/admin/users"
          className="inline-flex items-center gap-2 text-indigo-700 hover:text-indigo-700 mb-4 font-medium"
        >
          <ArrowLeft className="w-4 h-4" />
          {t('backToUsers')}
        </Link>
        <h1 className="text-3xl font-bold text-slate-900 flex items-center gap-3">
          <UserPlus className="w-8 h-8 text-indigo-700" />
          {t('newPageTitle')}
        </h1>
        <p className="text-slate-600 mt-2">{t('newPageSubtitle')}</p>
      </div>

      {error && (
        <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-medium text-red-800">{t('errorLabel')}</p>
            <p className="text-sm text-red-600 mt-1">{error}</p>
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Basic Information */}
        <div className="bg-white rounded-lg shadow-none border border-slate-200 p-6">
          <h2 className="text-lg font-semibold text-slate-900 mb-4">{t('basicInformation')}</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                {t('email')} <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-slate-400" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                  placeholder={t('emailPlaceholder')}
                />
              </div>
            </div>

            <div className="md:col-span-2">
              <p className="text-sm text-slate-600">{t('activationHint')}</p>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                {t('fullName')} <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-slate-400" />
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                  placeholder={t('fullNamePlaceholder')}
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                {t('phone')}
              </label>
              <div className="relative">
                <Phone className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-slate-400" />
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                  placeholder={t('phonePlaceholder')}
                />
              </div>
            </div>

            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-slate-700 mb-2">
                {t('organization')}
              </label>
              <div className="relative">
                <Building2 className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-slate-400" />
                <input
                  type="text"
                  value={organization}
                  onChange={(e) => setOrganization(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                  placeholder={t('organizationPlaceholder')}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Assign Conferences */}
        <div className="bg-white rounded-lg shadow-none border border-slate-200 p-6">
          <h2 className="text-lg font-semibold text-slate-900 mb-2">
            {t('assignConferences')} <span className="text-red-500">*</span>
          </h2>
          <p className="text-sm text-slate-600 mb-1">
            {t('assignConferencesHint')}
          </p>
          <p className="text-sm text-slate-600 mb-4">{t('abstractAccessHint')}</p>

          {conferences.length === 0 ? (
            <div className="text-center py-8 bg-slate-50 rounded-lg border border-slate-200">
              <p className="text-slate-600">{t('noConferencesAvailable')}</p>
              <p className="text-sm text-slate-500 mt-1">{t('createConferenceFirst')}</p>
            </div>
          ) : (
            <div className="space-y-2">
              {conferences.map((conference) => {
                const selected = selectedConferences.includes(conference.id)
                return (
                  <div
                    key={conference.id}
                    className={`p-4 rounded-lg border-2 transition-all ${
                      selected
                        ? 'border-indigo-500 bg-indigo-50'
                        : 'border-slate-200 hover:border-slate-300 bg-white'
                    }`}
                  >
                    <label className="flex items-center gap-3 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={selected}
                        onChange={() => toggleConference(conference.id)}
                        className="w-5 h-5 text-indigo-700 rounded border-slate-300 focus:ring-2 focus:ring-indigo-500"
                      />
                      <span className="font-medium text-slate-900">{conference.name}</span>
                    </label>
                    {selected && (
                      <label className="mt-3 ml-8 flex items-center gap-3 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={abstractAccess[conference.id] === true}
                          onChange={() =>
                            setAbstractAccess((prev) => ({
                              ...prev,
                              [conference.id]: prev[conference.id] !== true,
                            }))
                          }
                          className="w-4 h-4 text-indigo-700 rounded border-slate-300 focus:ring-2 focus:ring-indigo-500"
                        />
                        <span className="text-sm text-slate-800">{t('abstractAccess')}</span>
                      </label>
                    )}
                  </div>
                )
              })}
            </div>
          )}
        </div>

        {/* Permissions */}
        <div className="bg-white rounded-lg shadow-none border border-slate-200 p-6">
          <h2 className="text-lg font-semibold text-slate-900 mb-2">{t('permissions')}</h2>
          <p className="text-sm text-slate-600 mb-4">
            {t('permissionsHint')}
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {[
              { key: 'can_view_registrations', labelKey: 'permViewRegistrations', descKey: 'permViewRegistrationsDesc' },
              { key: 'can_export_data', labelKey: 'permExportData', descKey: 'permExportDataDesc' },
              { key: 'can_manage_payments', labelKey: 'permManagePayments', descKey: 'permManagePaymentsDesc' },
              { key: 'can_check_in', labelKey: 'permCheckIn', descKey: 'permCheckInDesc' },
              { key: 'can_generate_certificates', labelKey: 'permGenerateCertificates', descKey: 'permGenerateCertificatesDesc' },
              { key: 'can_manage_registration_form', labelKey: 'permManageRegistrationForm', descKey: 'permManageRegistrationFormDesc' },
              { key: 'can_view_all_registrations', labelKey: 'permViewAllRegistrations', descKey: 'permViewAllRegistrationsDesc' },
              { key: 'can_view_analytics', labelKey: 'permViewAnalytics', descKey: 'permViewAnalyticsDesc' },
              { key: 'can_edit_conference', labelKey: 'permEditConference', descKey: 'permEditConferenceDesc' },
              { key: 'can_delete_data', labelKey: 'permDeleteData', descKey: 'permDeleteDataDesc' },
            ].map((perm) => (
              <label
                key={perm.key}
                className={`flex items-start gap-3 p-4 rounded-lg border-2 cursor-pointer transition-all ${
                  permissions[perm.key as keyof typeof permissions]
                    ? 'border-green-500 bg-green-50'
                    : 'border-slate-200 hover:border-slate-300 bg-white'
                }`}
              >
                <input
                  type="checkbox"
                  checked={permissions[perm.key as keyof typeof permissions]}
                  onChange={() => togglePermission(perm.key as keyof typeof permissions)}
                  className="w-5 h-5 text-green-600 rounded border-slate-300 focus:ring-2 focus:ring-green-500 mt-0.5"
                />
                <div>
                  <span className="block font-medium text-slate-900">{t(perm.labelKey)}</span>
                  <span className="block text-sm text-slate-600">{t(perm.descKey)}</span>
                </div>
              </label>
            ))}
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center justify-end gap-4">
          <Link
            href="/admin/users"
            className="px-6 py-3 border border-slate-300 text-slate-700 rounded-lg font-semibold hover:bg-slate-50 transition-colors"
          >
            {c('cancel')}
          </Link>
          <button
            type="submit"
            disabled={loading}
            className="px-6 py-3 bg-indigo-700 text-white rounded-lg font-semibold hover:bg-indigo-800 transition-all shadow-none disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
          >
            {loading ? (
              <>
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                <span>{t('creating')}</span>
              </>
            ) : (
              <>
                <UserPlus className="w-5 h-5" />
                <span>{t('createConferenceAdminButton')}</span>
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  )
}

