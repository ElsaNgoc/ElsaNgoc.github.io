import { profile } from '../lib/data'

const NAV = [
  ['Work', '#projects'],
  ['About', '#experience'],
  ['Toolkit', '#toolkit'],
  ['Contact', '#contact'],
]

export function Header() {
  return (
    <header className="sticky top-0 z-10 border-b border-line bg-paper/95 backdrop-blur-sm">
      <div className="wrap flex h-16 items-center justify-between">
        <a href="#overview" className="tap font-display text-xl tracking-[-0.01em]">
          {profile.nickname}
          <span className="whitespace-pre max-sm:hidden"> Ngoc Dang</span>
        </a>
        <nav aria-label="Main">
          <ul className="flex gap-4 text-sm font-medium sm:gap-8">
            {NAV.map(([label, href]) => (
              <li key={href}>
                <a
                  href={href}
                  className="relative block py-3 after:absolute after:inset-x-0 after:bottom-2 after:h-px after:origin-left after:scale-x-0 after:bg-accent after:transition-transform after:duration-300 after:ease-soft hover:after:scale-x-100"
                >
                  {label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </header>
  )
}
