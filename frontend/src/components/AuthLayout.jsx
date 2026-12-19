import Chef from './Chef'
import Logo from './Logo'

// Login aur Signup dono isi layout ke andar aate hain.
// "children" = jo bhi is component ke andar likha jaayega (yahan form).
function AuthLayout({ title, subtitle, children }) {
  return (
    <div className="min-h-screen grid lg:grid-cols-2">
      {/* ===== Left: photo panel ===== */}
      <aside className="relative min-h-72 lg:min-h-screen overflow-hidden border-b lg:border-b-0 lg:border-r border-line">
        <img
          src="/images/hero.jpg"
          alt=""
          className="absolute inset-0 w-full h-full object-cover"
        />
        {/* Neeche se dark shade, taaki text padhne mein aaye */}
        <div className="absolute inset-0 bg-gradient-to-t from-ink/80 via-ink/25 to-transparent" />
        <div className="relative z-10 h-full flex flex-col justify-end gap-6 p-8 lg:p-12">
          <div className="hidden lg:block">
            <Chef mood="happy" size={120} />
          </div>
          <p className="font-headline text-3xl lg:text-4xl text-cream max-w-md text-balance">
            Good food, even with a kettle.
          </p>
        </div>
      </aside>

      {/* ===== Right: form ===== */}
      <main className="flex items-center justify-center px-6 py-16">
        <div className="w-full max-w-md flex flex-col gap-8">
          <header className="flex flex-col gap-3">
            <Logo size={36} textClass="text-xl" />
            <h1 className="font-headline text-4xl mt-2">{title}</h1>
            <p className="text-muted">{subtitle}</p>
          </header>
          {children}
        </div>
      </main>
    </div>
  )
}

export default AuthLayout