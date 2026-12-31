import { profile } from '../lib/data'

export function Toolkit() {
  return (
    <section id="toolkit" className="wrap py-20 md:py-28">
      <h2 className="section-title">Toolkit</h2>
      <div className="mt-12 grid grid-cols-2 gap-x-6 gap-y-12 md:grid-cols-3 lg:grid-cols-5">
        {profile.toolkit.map(({ group, items }) => (
          <div key={group}>
            <h3 className="text-xl leading-tight">{group}</h3>
            <ul className="mt-4 space-y-2 text-[0.9375rem]">
              {items.map((item) => <li key={item}>{item}</li>)}
            </ul>
          </div>
        ))}
      </div>
    </section>
  )
}
