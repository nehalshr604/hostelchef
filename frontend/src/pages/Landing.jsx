import { Link } from 'react-router-dom'
import { ShoppingBasket, CookingPot, BookOpen, Clock, IndianRupee } from 'lucide-react'
import Logo from '../components/Logo'
import Chef from '../components/Chef'

// "How it works" ke 3 steps. Data alag rakha hai taaki JSX saaf rahe.
const steps = [
  {
    icon: ShoppingBasket,
    title: '1. Add your ingredients',
    text: 'Check off the staples sitting on your shelf: noodles, eggs, bread, onions or basic spices.',
  },
  {
    icon: CookingPot,
    title: '2. Select your tools',
    text: 'Pick only what you actually have in your room: electric kettle, induction, microwave or sandwich maker.',
  },
  {
    icon: BookOpen,
    title: '3. Get recipes you can make now',
    text: 'See clear, step-by-step dishes that fit your setup, time and budget, with no missing pans.',
  },
]

function Landing() {
  return (
    <div className="min-h-screen flex flex-col">
      {/* ===== Header ===== */}
      <header className="border-b border-line">
        <div className="max-w-6xl mx-auto px-6 py-5 flex items-center justify-between gap-6">
          <Logo size={40} />
          <nav className="flex items-center gap-6">
            <a href="#how-it-works" className="hidden sm:inline text-muted hover:text-ink transition-colors">
              How it works
            </a>
            <Link to="/login" className="text-muted hover:text-ink transition-colors">
              Log in
            </Link>
            <Link
              to="/signup"
              className="bg-terracotta hover:bg-terracotta-dark text-white px-5 py-2.5 rounded-xl transition-colors"
            >
              Get started
            </Link>
          </nav>
        </div>
      </header>

      <main className="flex-1">
        {/* ===== Hero ===== */}
        <section className="max-w-6xl mx-auto px-6 py-16 grid lg:grid-cols-2 gap-12 items-center">
          <div className="flex flex-col items-start gap-6">
            <h1 className="font-headline text-4xl lg:text-6xl leading-tight text-balance">
              Cook something good with what you already have.
            </h1>
            <p className="text-lg text-muted max-w-prose">
              Tell us what's in your room and which tools you own. HostelChef suggests simple recipes
              that actually work with a kettle or an induction.
            </p>
            <div className="flex flex-wrap items-center gap-6 pt-2">
              <Link
                to="/signup"
                className="bg-terracotta hover:bg-terracotta-dark text-white px-6 py-3 rounded-xl transition-colors"
              >
                Get started
              </Link>
              <a href="#how-it-works" className="underline underline-offset-4 decoration-line hover:text-terracotta">
                See how it works
              </a>
            </div>
          </div>

          {/* Photo + jhaankta hua chef */}
          <div className="relative">
            <div className="hidden sm:block absolute -bottom-8 -left-8 z-10 drop-shadow-md">
              <Chef mood="happy" size={130} />
            </div>
            <div className="rounded-2xl border border-line bg-card p-2.5 shadow-sm">
              <img
                src="/images/hero.jpg"
                alt="A simple home-style meal on a hostel desk next to an electric kettle"
                className="w-full aspect-[4/3] object-cover rounded-xl"
              />
            </div>
          </div>
        </section>

        {/* ===== How it works ===== */}
        <section id="how-it-works" className="border-t border-line bg-[#F4F0E9]/60 py-16">
          <div className="max-w-6xl mx-auto px-6 flex flex-col gap-8">
            <div className="flex flex-col gap-2">
              <h2 className="font-headline text-3xl">How it works</h2>
              <p className="text-muted">
                Three quiet steps from an empty stomach to a warm meal, built around hostel constraints.
              </p>
            </div>

            <div className="grid md:grid-cols-3 gap-6">
              {steps.map((step) => (
                <article key={step.title} className="bg-card border border-line rounded-2xl p-6 flex flex-col gap-4">
                  <div className="w-11 h-11 rounded-xl bg-terracotta-light flex items-center justify-center">
                    <step.icon className="w-5 h-5 text-terracotta" strokeWidth={1.75} />
                  </div>
                  <h3 className="font-headline text-xl">{step.title}</h3>
                  <p className="text-muted">{step.text}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* ===== Example recipe ===== */}
        <section className="max-w-6xl mx-auto px-6 py-16 grid lg:grid-cols-2 gap-10 items-center">
          <div className="flex flex-col gap-4">
            <h2 className="font-headline text-3xl text-balance">Honest recipes, written for a hostel desk.</h2>
            <p className="text-lg text-muted">
              Every recipe shows the real prep time, estimated ingredient cost in rupees and the exact
              appliance it needs, with nothing hidden until step four.
            </p>
          </div>

          <article className="bg-card border border-line rounded-2xl p-5 grid sm:grid-cols-2 gap-5 shadow-sm">
            <img
              src="/images/maggi.jpg"
              alt="Vegetable masala Maggi in a bowl"
              className="w-full aspect-[4/3] sm:aspect-auto sm:h-full object-cover rounded-xl"
            />
            <div className="flex flex-col gap-3">
              <div className="flex items-center justify-between text-sm text-muted">
                <span className="bg-sage-light text-sage px-2.5 py-0.5 rounded-full">Veg</span>
                <span className="flex items-center gap-3">
                  <span className="flex items-center gap-1"><Clock className="w-4 h-4" /> 12 min</span>
                  <span className="flex items-center gap-0.5"><IndianRupee className="w-4 h-4" />35</span>
                </span>
              </div>
              <h3 className="font-headline text-2xl">Vegetable Masala Maggi</h3>
              <p className="text-muted">
                Simmered with finely chopped onion, tomato, peas and extra chilli flakes in a single kettle.
              </p>
              <div className="mt-auto pt-3 border-t border-line flex items-center gap-2 text-sm text-muted">
                Tools used:
                <span className="border border-line rounded-full px-3 py-0.5">Electric kettle</span>
              </div>
            </div>
          </article>
        </section>
      </main>

      {/* ===== Footer ===== */}
      <footer className="border-t border-line">
        <div className="max-w-6xl mx-auto px-6 py-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <Logo size={32} textClass="text-xl" />
          <p className="text-muted">Simple, honest recipes for hostel rooms and everyday cooking tools.</p>
        </div>
      </footer>
    </div>
  )
}

export default Landing