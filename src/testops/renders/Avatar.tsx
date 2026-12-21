// Avatars of the demo users that appear inside the product renders (title bar,
// tester, defect assignee). They are ILLUSTRATIONS of fictional demo users, never
// photos or names of real people.
//
// Photos can replace the illustrations later without touching the renders:
//   1. put a square photo per face in public/avatars/<face>.webp
//      (e.g. public/avatars/linh.webp), 96x96 px (shown at 20-32 px, so 3x is
//      enough), WebP or JPEG, under ~12 KB, face centred (the frame is a circle);
//   2. list it in AVATAR_PHOTOS below (or pass `src` to one avatar).
// Only use photos the company holds a licence for (stock licence or written consent).

/** The fictional demo users drawn by <Avatar/>. */
export type AvatarFace = 'linh' | 'minh' | 'hoa' | 'an' | 'mai' | 'khoa';

/** Licensed photos that replace the illustration of a face (empty: illustrations only). */
const AVATAR_PHOTOS: Partial<Record<AvatarFace, string>> = {};

interface Look {
  bg: string; skin: string; hair: string; shirt: string;
  style: 'long' | 'short' | 'bun' | 'curly' | 'bob' | 'side';
  glasses?: boolean;
}

const LOOKS: Record<AvatarFace, Look> = {
  linh: { bg: '#DCE8FB', skin: '#F5D3B8', hair: '#2B2321', shirt: '#2E5AAC', style: 'long' },
  minh: { bg: '#FFE4D6', skin: '#E7B48F', hair: '#1F1A17', shirt: '#C4461A', style: 'short' },
  hoa: { bg: '#E2F5EA', skin: '#C98F67', hair: '#3A2A22', shirt: '#067647', style: 'bun' },
  an: { bg: '#F3E8FF', skin: '#8D5A3B', hair: '#17110E', shirt: '#6941C6', style: 'curly' },
  mai: { bg: '#FFF4D6', skin: '#F1C7A5', hair: '#5A3A28', shirt: '#B54708', style: 'bob' },
  khoa: { bg: '#E6F0F2', skin: '#D9A27C', hair: '#2A2623', shirt: '#344054', style: 'side', glasses: true },
};

function Hair({ look, back }: { look: Look; back: boolean }) {
  const h = look.hair;
  switch (look.style) {
    case 'long':
      return back
        ? <path d="M9.5 19c0-7 4.4-11.5 10.5-11.5S30.5 12 30.5 19v12h-21z" fill={h} />
        : <path d="M12.2 18.6c1.4-4.3 4.6-6.6 7.8-6.6 3.6 0 6.6 2.3 7.8 6.4-3.4-.4-6.6-1.9-8.6-4.2-1.3 2.2-3.7 3.8-7 4.4z" fill={h} />;
    case 'bun':
      return back
        ? <circle cx="20" cy="8.6" r="4" fill={h} />
        : <path d="M12 19.2c.3-5 3.6-8.2 8-8.2s7.7 3.2 8 8.2c-2.6-2.4-5-3.6-8-3.6s-5.4 1.2-8 3.6z" fill={h} />;
    case 'curly':
      return back ? null : (
        <g fill={h}>
          <circle cx="14.5" cy="14.5" r="3.4" /><circle cx="19" cy="12.4" r="3.6" /><circle cx="24" cy="13" r="3.5" />
          <circle cx="27" cy="16.4" r="2.8" /><circle cx="12.6" cy="18" r="2.4" />
        </g>
      );
    case 'bob':
      return back
        ? <path d="M10.6 20c0-6.6 4-10.8 9.4-10.8s9.4 4.2 9.4 10.8v6.4h-3.2v-6h-12.4v6h-3.2z" fill={h} />
        : <path d="M12.4 19.4c.6-4.6 3.6-7.6 7.6-7.6s7 3 7.6 7.6c-4.6 0-8.4-1.4-10.4-3.8-1 1.8-2.6 3.2-4.8 3.8z" fill={h} />;
    case 'side':
      return back ? null : <path d="M12.3 18.8c-.2-5.4 3.2-8.4 7.9-8.4 4.4 0 7.6 2.6 7.6 7.2-3.8-.2-7.6-1.2-10.4-3.4-.8 2.2-2.6 3.8-5.1 4.6z" fill={h} />;
    default:
      return back ? null : <path d="M12.4 18.4c.4-4.8 3.4-7.6 7.6-7.6s7.2 2.8 7.6 7.6c-2.2-1.8-4.8-2.6-7.6-2.6s-5.4.8-7.6 2.6z" fill={h} />;
  }
}

/** Flat illustrated face (or a licensed photo when one is configured). Decorative. */
export default function Avatar({ face, size = 28, className, src }: {
  face: AvatarFace; size?: number; className?: string; src?: string;
}) {
  const photo = src ?? AVATAR_PHOTOS[face];
  const cls = className ? `avatar ${className}` : 'avatar';
  if (photo) {
    return <span className={cls} aria-hidden="true"><img src={photo} alt="" width={size} height={size} loading="lazy" /></span>;
  }
  const l = LOOKS[face];
  return (
    <span className={cls} aria-hidden="true">
      <svg viewBox="0 0 40 40" width={size} height={size}>
        <rect width="40" height="40" fill={l.bg} />
        <Hair look={l} back />
        <path d="M6 40c1.2-7.4 6.8-11.6 14-11.6S32.8 32.6 34 40z" fill={l.shirt} />
        <path d="M16.6 26.2h6.8v4.4c-1 1.4-2.2 2.1-3.4 2.1s-2.4-.7-3.4-2.1z" fill={l.skin} />
        <ellipse cx="20" cy="19.4" rx="7.8" ry="8.6" fill={l.skin} />
        <Hair look={l} back={false} />
        <circle cx="17.1" cy="20" r="1" fill="#1D1D1F" />
        <circle cx="22.9" cy="20" r="1" fill="#1D1D1F" />
        <path d="M17.6 23.6c1.4 1.2 3.4 1.2 4.8 0" stroke="#1D1D1F" strokeWidth="1.1" strokeLinecap="round" fill="none" />
        {l.glasses && (
          <g stroke="#1D1D1F" strokeWidth=".9" fill="none">
            <circle cx="17.1" cy="20" r="2.4" /><circle cx="22.9" cy="20" r="2.4" /><path d="M19.5 20h1" />
          </g>
        )}
      </svg>
    </span>
  );
}
