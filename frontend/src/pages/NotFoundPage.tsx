import { Link } from 'react-router'

export function NotFoundPage() {
  return (
    <section className="message-page">
      <p className="eyebrow">404</p>
      <h1>Страница не найдена</h1>
      <p>Такого адреса в приложении нет.</p>
      <Link className="button" to="/games">К списку игр</Link>
    </section>
  )
}
