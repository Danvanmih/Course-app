import { useState, type FormEvent } from 'react'
import { Navigate, useLocation, useNavigate } from 'react-router'
import type { AuthState } from '../hooks/useAuth'
import { supabase } from '../lib/supabase'

type AuthMode = 'signin' | 'signup'

type AuthLocationState = {
  from?: string
}

export function AuthPage({ auth }: { auth: AuthState }) {
  const navigate = useNavigate()
  const location = useLocation()
  const [mode, setMode] = useState<AuthMode>('signin')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [pending, setPending] = useState(false)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  if (auth.status === 'checking') {
    return <p role="status" className="message-page">Проверяем сессию...</p>
  }

  if (auth.status === 'authenticated') {
    return <Navigate to="/games" replace />
  }

  const from = (location.state as AuthLocationState | null)?.from ?? '/games'

  function changeMode(nextMode: AuthMode) {
    setMode(nextMode)
    setError('')
    setMessage('')
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    const normalizedEmail = email.trim()

    if (normalizedEmail === '') {
      setError('Введите email.')
      return
    }

    if (password.length < 6) {
      setError('Пароль должен содержать минимум 6 символов.')
      return
    }

    try {
      setPending(true)
      setError('')
      setMessage('')

      if (mode === 'signup') {
        const { data, error: signUpError } = await supabase.auth.signUp({
          email: normalizedEmail,
          password,
          options: {
            emailRedirectTo: window.location.origin,
          },
        })

        if (signUpError) {
          throw signUpError
        }

        if (data.session) {
          navigate(from, { replace: true })
        } else {
          setMessage('Регистрация создана. Проверьте почту и подтвердите email, затем выполните вход.')
        }

        return
      }

      const { error: signInError } = await supabase.auth.signInWithPassword({
        email: normalizedEmail,
        password,
      })

      if (signInError) {
        throw signInError
      }

      navigate(from, { replace: true })
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Не удалось выполнить авторизацию.')
    } finally {
      setPending(false)
    }
  }

  return (
    <section className="auth-page">
      <p className="eyebrow">Личный кабинет</p>
      <h1>{mode === 'signin' ? 'Вход' : 'Регистрация'}</h1>
      <p className="page-description">
        После входа игры сохраняются в Supabase и доступны только владельцу аккаунта.
      </p>

      <div className="auth-switch" role="group" aria-label="Режим авторизации">
        <button
          type="button"
          className={mode === 'signin' ? 'button' : 'button button--secondary'}
          onClick={() => changeMode('signin')}
          disabled={pending}
        >
          Вход
        </button>
        <button
          type="button"
          className={mode === 'signup' ? 'button' : 'button button--secondary'}
          onClick={() => changeMode('signup')}
          disabled={pending}
        >
          Регистрация
        </button>
      </div>

      <form className="game-form auth-form" onSubmit={handleSubmit}>
        {error && <p className="form-error">{error}</p>}
        {message && <p className="form-message">{message}</p>}

        <label>
          Email
          <input
            type="email"
            autoComplete="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            disabled={pending}
          />
        </label>

        <label>
          Пароль
          <input
            type="password"
            autoComplete={mode === 'signin' ? 'current-password' : 'new-password'}
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            disabled={pending}
          />
        </label>

        <button className="button" type="submit" disabled={pending}>
          {pending
            ? 'Подождите...'
            : mode === 'signin'
              ? 'Войти'
              : 'Зарегистрироваться'}
        </buttton>
      </form>
    </section>
  )
}
