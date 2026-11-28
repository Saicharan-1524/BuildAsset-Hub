import { useEffect, useRef } from 'react'

const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID

export default function GoogleSignIn({ onCredential, onError, disabled = false }) {
  const mountRef = useRef(null)
  const handlersRef = useRef({ onCredential, onError })
  handlersRef.current = { onCredential, onError }

  useEffect(() => {
    if (!clientId || !mountRef.current) return undefined
    let cancelled = false

    const renderGoogleButton = () => {
      const google = window.google?.accounts?.id
      if (cancelled || !google || !mountRef.current) return
      google.initialize({
        client_id: clientId,
        callback: response => {
          if (!response.credential) return
          Promise.resolve(handlersRef.current.onCredential(response.credential))
            .catch(error => handlersRef.current.onError(error.message || 'Google sign-in failed.'))
        }
      })
      mountRef.current.replaceChildren()
      google.renderButton(mountRef.current, {
        theme: 'outline', size: 'large', shape: 'rectangular', text: 'continue_with',
        logo_alignment: 'left', width: Math.max(240, Math.floor(mountRef.current.clientWidth))
      })
    }

    if (window.google?.accounts?.id) {
      renderGoogleButton()
    } else {
      let script = document.getElementById('google-identity-services')
      if (!script) {
        script = document.createElement('script')
        script.id = 'google-identity-services'
        script.src = 'https://accounts.google.com/gsi/client'
        script.async = true
        script.defer = true
        document.head.appendChild(script)
      }
      script.addEventListener('load', renderGoogleButton)
    }
    return () => { cancelled = true }
  }, [])

  if (clientId) return <div className={`google-button-wrap ${disabled ? 'google-disabled' : ''}`} ref={mountRef} aria-label="Continue with Google" />

  return <button className="google-fallback" type="button" disabled={disabled} onClick={() => onError('Google sign-in needs VITE_GOOGLE_CLIENT_ID to be configured.')}>
    <svg viewBox="0 0 48 48" aria-hidden="true"><path fill="#4285F4" d="M43.6 24.5c0-1.4-.1-2.8-.4-4.1H24v7.8h11a9.4 9.4 0 0 1-4.1 6.2v5.1h6.6c3.9-3.6 6.1-8.9 6.1-15Z"/><path fill="#34A853" d="M24 44c5.5 0 10.1-1.8 13.5-4.9l-6.6-5.1c-1.8 1.2-4 1.9-6.9 1.9-5.3 0-9.8-3.6-11.4-8.4H5.8v5.3A20.4 20.4 0 0 0 24 44Z"/><path fill="#FBBC05" d="M12.6 27.5a12.2 12.2 0 0 1 0-7v-5.3H5.8a20.4 20.4 0 0 0 0 17.6l6.8-5.3Z"/><path fill="#EA4335" d="M24 12.1c3 0 5.7 1 7.8 3.1l5.8-5.8C34.1 6 29.5 4 24 4A20.4 20.4 0 0 0 5.8 15.2l6.8 5.3c1.6-4.8 6.1-8.4 11.4-8.4Z"/></svg>
    Continue with Google
  </button>
}
