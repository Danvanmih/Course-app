import { NavLink, Outlet } from 'react-router'

export function AppLayout() {
  return (
    <div className="app">
      <header className="site-header">
        <div>
          <p className="app-title">SuperGameShop</p>
          <p className="app-subtitle">Учебный игровой магазин</p>
        </div>

        <nav aria-label="Основная навигация">
          <NavLink to="/games" end>Каталог</NavLink>
          <NavLink to="/games/new">Добавить игру</NavLink>
        </nav>
      </header>

      <main className="content">
        <Outlet />
      </main>
    </div>
  )
}
