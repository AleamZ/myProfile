// Small building blocks shared by the product renders and the page sections.
import { SPRITE_SYMBOLS } from './sprite.ts';
import type { IconName } from './sprite.ts';

/** Icon inside a product render (class "i", sized by s12 / s16 / s18). */
export function Ri({ n, c }: { n: IconName; c?: string }) {
  return <svg className={c ? `i ${c}` : 'i'}><use href={`#i-${n}`} /></svg>;
}

/** Decorative icon on the page (class "icon", 20px by default). */
export function Icon({ n, className = 'icon' }: { n: IconName; className?: string }) {
  return <svg className={className} aria-hidden="true"><use href={`#i-${n}`} /></svg>;
}

/** The sprite every <Icon/> and <Ri/> points at; once per page. */
export function IconSprite() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      style={{ position: 'absolute', width: 0, height: 0, overflow: 'hidden' }}
      aria-hidden="true"
      dangerouslySetInnerHTML={{ __html: SPRITE_SYMBOLS }}
    />
  );
}
