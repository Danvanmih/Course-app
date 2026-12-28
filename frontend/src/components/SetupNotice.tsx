export function SetupNotice() {
  return (
    <main className="app content">
      <h1>Не настроено подключение к Supabase</h1>
      <p>
        Создайте в папке <code>frontend</code> файл <code>.env.local</code> по образцу{' '}
        <code>.env.example</code>, укажите URL и publishable key своего проекта и
        перезапустите <code>npm run dev</code>.
      </p>
    </main>
  )
}
