import { useSearchParams } from 'react-router-dom'

const SSO_MESSAGES = {
  nomatch: "You don't have PC Tool access yet — ask Joe Monchek to enable it in the Liberty Hub.",
  unavailable: 'Microsoft sign-in is not configured yet. Contact Joe Monchek.',
  error: 'Something went wrong signing you in. Please try again.',
}

function MicrosoftLogo() {
  return (
    <svg width="18" height="18" viewBox="0 0 21 21" xmlns="http://www.w3.org/2000/svg">
      <rect x="1"  y="1"  width="9" height="9" fill="#F25022" />
      <rect x="11" y="1"  width="9" height="9" fill="#7FBA00" />
      <rect x="1"  y="11" width="9" height="9" fill="#00A4EF" />
      <rect x="11" y="11" width="9" height="9" fill="#FFB900" />
    </svg>
  )
}

export default function Login() {
  const [params] = useSearchParams()
  const ssoError = params.get('sso')

  return (
    <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: '#f1f5f9' }}>
      <div className="bg-white rounded-2xl shadow-xl p-10 w-full max-w-md">
        <div className="flex flex-col items-center mb-8">
          <img
            src="/branding/liberty-logo-dark-text.png"
            alt="Liberty Integrated Solutions"
            style={{ height: 64, width: 'auto', objectFit: 'contain' }}
          />
          <h1 className="text-2xl font-bold mt-5" style={{ color: '#0f172a' }}>PC Lifecycle Board</h1>
          <p className="text-gray-500 text-sm mt-1">Project Coordinator Portal</p>
        </div>

        {ssoError && (
          <p className="text-red-500 text-sm text-center mb-6">
            {SSO_MESSAGES[ssoError] || SSO_MESSAGES.error}
          </p>
        )}

        <a
          href="/auth/login"
          className="w-full flex items-center justify-center gap-3 py-3 rounded-lg font-semibold text-sm border border-gray-300 hover:bg-gray-50"
          style={{ color: '#0f172a' }}
        >
          <MicrosoftLogo />
          Sign in with Microsoft
        </a>

        <p className="text-center text-xs text-gray-400 mt-8">Liberty Integrated Solutions © 2026</p>
      </div>
    </div>
  )
}
