import { Reveal } from '@/components/ui/Reveal'

export function SectionHeading({ title, subtitle, id }: { title: string; subtitle: string; id?: string }) {
  return (
    <Reveal className="mb-8 text-center sm:mb-10">
      <h2 id={id} className="text-3xl font-bold tracking-tight text-ink sm:text-[2.6rem]">
        {title}
      </h2>
      <p className="mx-auto mt-2 max-w-2xl text-base text-ink sm:text-lg">{subtitle}</p>
    </Reveal>
  )
}
