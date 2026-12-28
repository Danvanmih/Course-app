import { Fragment } from 'react'
import { Navigate, Outlet, useLocation } from 'react-router'
import type { AuthState } from '../hooks/useAuth'

export function RequireAuth({ auth }: { auth: AuthState }) {
  const location = useLocation()

  if (auth.status === 'checking') {
    return <p role="status" className="message-page">Проверяем сессию...</p>
  }

  if (auth.status === 'guest') {
    return (
      <Navigate
        to="/auth"
        replace
        state={{ from: location.pathname }}
      />
    )
  }

  // При смене аккаунта key пересоздаёт страницы, и данные прошлого пользователя исчезают.
  return (
    <Fragment key={auth.session.user.id}>
      <Outlet />
    </Fragment>
  )
}
