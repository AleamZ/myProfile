import type { Localized } from '../i18n/lang'

// ── Projects data ──────────────────────────────────────────────
// `blurb` is localized ({ en, vi, ko }); names/tech stay as-is.
//   • repoUrl + allowSource !== false → Source tab shows a live GitHub browser.
//   • no repoUrl (or allowSource:false) → private: live preview + link only.

export interface Project {
    id: string
    name: string
    year?: string
    blurb: Localized
    tech: string[]
    demoUrl?: string
    repoUrl?: string
    branch?: string
    entryFile?: string
    allowSource?: boolean
    /** Some sites block iframe embedding (X-Frame-Options/CSP). */
    embeddable?: boolean
    image?: string
}

export const PROJECTS: Project[] = [
    {
        id: 'music-together',
        name: 'Music Together',
        year: '2026',
        blurb: {
            en: 'Listen to the same song at the same moment: a shared YouTube queue, a DJ, live chat and a small 2D and 3D world.',
            vi: 'Cả phòng nghe cùng một bài, cùng một lúc: hàng đợi YouTube chung, DJ, trò chuyện trực tiếp và một thế giới 2D, 3D nhỏ.',
            ko: '같은 노래를 같은 순간에 듣는 방입니다. 공유 YouTube 대기열과 DJ, 실시간 채팅, 작은 2D·3D 월드가 있습니다.',
        },
        tech: ['Next.js', 'React', 'Supabase', 'Tailwind CSS', 'TypeScript'],
        demoUrl: 'https://music-together-eight.vercel.app',
        repoUrl: 'https://github.com/AleamZ/Music-Together',
        branch: 'main',
        entryFile: 'app/room/[code]/RoomClient.tsx',
        allowSource: true,
    },
    {
        id: 'genflow',
        name: 'GenFlow',
        year: '2026',
        blurb: {
            en: 'Code dependency visualizer — parses JS/TS via a real AST into an interactive force-directed graph.',
            vi: 'Trình trực quan hóa phụ thuộc mã nguồn — phân tích JS/TS bằng AST thật thành đồ thị lực kéo tương tác.',
            ko: '코드 의존성 시각화 도구 — 실제 AST로 JS/TS를 분석해 인터랙티브 force-directed 그래프로 렌더링.',
        },
        tech: ['ts-morph', 'React', 'Fastify', 'TypeScript', 'Electron', 'Vite', 'zustand'],
        demoUrl: 'https://genflow-ghzd.onrender.com',
        repoUrl: 'https://github.com/AleamZ/GenFlow',
        branch: 'main',
        entryFile: 'analyzer/src/core/buildGraph.ts',
        allowSource: true,
    },
    {
        id: 'sales-management',
        name: 'Sales Management',
        year: '2025',
        blurb: {
            en: 'A shop app for the sales counter, stock, bills and returns, and revenue reports.',
            vi: 'Ứng dụng cho cửa hàng: bán tại quầy, tồn kho, hóa đơn, trả hàng và báo cáo doanh thu.',
            ko: '계산대 판매, 재고, 영수증과 반품, 매출 보고서를 다루는 매장용 앱입니다.',
        },
        tech: ['React', 'TypeScript', 'Ant Design', 'React Query'],
        demoUrl: 'https://sales-management-henna.vercel.app',
        repoUrl: 'https://github.com/AleamZ/Sales-Management',
        branch: 'main',
        entryFile: 'src/components/basicUI/FilterBox.tsx',
        allowSource: true,
    },
    {
        id: 'amanotes',
        name: 'Amanotes Test',
        year: '2025',
        blurb: {
            en: 'Course-marketplace UI with cart, live filtering and an AI chat box.',
            vi: 'Giao diện chợ khóa học với giỏ hàng, lọc trực tiếp và hộp chat AI.',
            ko: '장바구니, 실시간 필터, AI 채팅이 있는 강의 마켓플레이스 UI.',
        },
        tech: ['React', 'Vite', 'Ant Design', 'styled-components'],
        demoUrl: 'https://amanotes-test-job.vercel.app',
        repoUrl: 'https://github.com/AleamZ/Amanotes-Test-Job',
        branch: 'main',
        entryFile: 'src/App.tsx',
        allowSource: true,
    },
    {
        id: 'toast',
        name: 'Toast',
        year: '2025',
        blurb: {
            en: 'Multi-language SaaS landing (EN · KO · VI) on the Next.js App Router.',
            vi: 'Trang SaaS đa ngôn ngữ (EN · KO · VI) trên Next.js App Router.',
            ko: 'Next.js App Router 기반 다국어 SaaS 랜딩 (EN · KO · VI).',
        },
        tech: ['Next.js', 'React', 'Tailwind CSS', 'i18n'],
        demoUrl: 'https://toast-test-job.vercel.app',
        repoUrl: 'https://github.com/AleamZ/TOAST-TEST-JOB',
        branch: 'main',
        entryFile: 'src/components/Hero.tsx',
        allowSource: true,
    },
    {
        id: 'streamcargo',
        name: 'StreamCargo',
        year: '2025',
        blurb: {
            en: 'Logistics & cargo management platform — in production.',
            vi: 'Nền tảng quản lý logistics & vận chuyển — đang vận hành thực tế.',
            ko: '물류 & 화물 관리 플랫폼 — 운영 중.',
        },
        tech: ['React', 'TypeScript', 'Production'],
        demoUrl: 'https://streamcargo.vn',
        allowSource: false,
        embeddable: false,
    },
]
