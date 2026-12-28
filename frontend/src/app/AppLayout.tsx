import { useState } from 'react'
import { NavLink, Outlet } from 'react-router'
import type { AuthState } from '../hooks/useAuth'
import { supabase } from '../lib/supabase'

export function AppLayout({ auth }: { auth: AuthState }) {
  const [signOutPending, setSignOutPending] = useState(false)
  const [signOutError, setSignOutError] = useState('')

  async function handleSignOut() {
    try {
      setSignOutPending(true)
      setSignOutError('')
      const { error } = await supabase.auth.signOut({ scope: 'local' })

      if (error) {
        throw error
      }
    } catch (reason) {
      setSignOutError(reason instanceof Error ? reason.message : 'Не удалось выйти.')
    } finally {
      setSignOutPending(false)
    }
  }

  return (
    <div className="app">
      <header className="site-header">
        <div>
          <p className="app-title">SuperGameShop</p>
          <p className="app-subtitle">Учебный игровой магазин</p>
        </div>

        <div className="header-actions">
          <nav aria-label="Основная навигация">
            {auth.status === 'authenticated' ? (
              <>
                <NavLink to="/games" end>Каталог</NavLink>
                <NavLink to="/games/new">Добавить игру</NavLink>
                <NavLink to="/summary">Сводка</NavLink>
              </>
            ) : (
              <NavLink to="/auth">Вход</NavLink>
            )}
          </nav>

          {auth.status === 'authenticated' && (
            <div className="session-info">
              <span>{auth.session.user.email ?? 'Пользователь'}</span>
              <button
                className="button button--secondary"
                type="button"
                onClick={handleSignOut}
                disabled={signOutPending}
              >
                {signOutPending ? 'Выход...' : 'Выйти'}
              </button>
            </div>
          )}
        </div>
      </header>

      {signOutError && <p className="form-error header-error">{signOutError}</p>}

      <main className="content">
        <Outlet />
      </main>
    </div>
  )
}
