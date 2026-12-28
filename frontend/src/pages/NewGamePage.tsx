import { useState } from 'react'
import type { Session } from '@supabase/supabase-js'
import { useNavigate } from 'react-router'
import { GameForm } from '../components/GameForm'
import type { PlatformResource } from '../hooks/usePlatforms'
import { supabase } from '../lib/supabase'
import { ApiError } from '../services/api'
import { clearDraft, loadDraft, saveDraft } from '../services/draftStorage'
import { createGameViaApi } from '../services/games'
import type { GameDraft } from '../types/game'

type NewGamePageProps = {
  session: Session
  platformResource: PlatformResource
}

export function NewGamePage({ session, platformResource }: NewGamePageProps) {
  const navigate = useNavigate()
  const userId = session.user.id
  const [initial] = useState(() => loadDraft(userId))
  const [sessionExpired, setSessionExpired] = useState(false)

  async function handleSave(draft: GameDraft) {
    try {
      const created = await createGameViaApi(draft, session.access_token)
      clearDraft(userId)
      navigate(`/games/${created.id}`)
    } catch (reason) {
      if (reason instanceof ApiError && reason.status === 401) {
        saveDraft(userId, draft)
        setSessionExpired(true)
      }

      throw reason
    }
  }

  function handleCancel() {
    clearDraft(userId)
    navigate('/games')
  }

  return (
    <section>
      <p className="eyebrow">Новая запись</p>
      <h1>Добавление игры</h1>
      <p className="page-description">
        Игру проверяет и сохраняет сервер приложения, владельцем становится текущий пользователь.
      </p>

      {sessionExpired && (
        <p className="form-message">
          Черновик сохранён и вернётся в форму после входа.{' '}
          <button
            className="text-button"
            type="button"
            onClick={() => void supabase.auth.signOut({ scope: 'local' })}
          >
            Войти снова
          </button>
        </p>
      )}

      <GameForm
        initial={initial}
        buttonText="Добавить игру"
        onSave={handleSave}
        onCancel={handleCancel}
        platformResource={platformResource}
      />
    </section>
  )
}
