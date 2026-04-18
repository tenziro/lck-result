interface PageHeroProps {
  eyebrow: string;
  title: string;
  description?: string;
  children?: React.ReactNode;
}

export function PageHero({ eyebrow, title, description, children }: PageHeroProps) {
  return (
    <section
      className="py-12 border-b border-dim"
      style={{
        backgroundImage:
          'radial-gradient(ellipse at 50% 0%, rgba(200, 170, 110, 0.08) 0%, transparent 60%)',
      }}
    >
      <div className="max-w-[1280px] mx-auto px-8">
        <div className="eyebrow mb-4">{eyebrow}</div>
        <h1 className="mb-2">{title}</h1>
        {description && (
          <p className="text-gold-muted max-w-[640px] leading-relaxed">{description}</p>
        )}
        {children}
      </div>
    </section>
  );
}
