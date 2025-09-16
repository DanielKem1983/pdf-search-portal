import { useState } from 'react'
import MobileWizard from './components/MobileWizard'

function App() {
  const [isOpen, setIsOpen] = useState(false)

  return (
    <div className="min-h-[200vh] bg-gradient-to-b from-white to-zinc-100 dark:from-zinc-900 dark:to-black text-zinc-900 dark:text-zinc-100">
      <header className="sticky top-0 z-10 border-b border-zinc-200/60 bg-white/80 backdrop-blur dark:border-zinc-800/60 dark:bg-zinc-900/80">
        <div className="mx-auto flex max-w-screen-sm items-center justify-between px-4 py-3">
          <h1 className="text-lg font-semibold">Dashboard</h1>
          <button
            className="rounded-md bg-zinc-900 px-3 py-2 text-sm font-medium text-white shadow hover:bg-zinc-800 dark:bg-white dark:text-black"
            onClick={() => setIsOpen(true)}
          >
            Добавить объект
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-screen-sm px-4 py-6">
        <p className="mb-4">Скролль ниже, затем открой визард — фон не должен прокручиваться на мобильных.</p>
        <div className="h-[120vh] rounded-lg border border-dashed p-4 text-sm opacity-70">
          Placeholder content to emulate dashboard scroll area
        </div>
      </main>

      <MobileWizard
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}
        title="Добавить объект"
      >
        <form className="space-y-3">
          <label className="block">
            <span className="mb-1 block text-sm font-medium">Название</span>
            <input className="w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-zinc-400 dark:border-zinc-700 dark:bg-zinc-800" placeholder="Мой объект" />
          </label>
          <label className="block">
            <span className="mb-1 block text-sm font-medium">Описание</span>
            <textarea className="w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-zinc-400 dark:border-zinc-700 dark:bg-zinc-800" rows={3} placeholder="Коротко опишите" />
          </label>
          <button type="submit" className="w-full rounded-md bg-zinc-900 px-3 py-2 text-sm font-medium text-white hover:bg-zinc-800 dark:bg-white dark:text-black">Создать</button>
        </form>
      </MobileWizard>
    </div>
  )
}

export default App
