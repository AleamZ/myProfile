import { LOGO_PATH } from './aleamPath'

interface LogoMarkProps {
    className?: string
    title?: string
    decorative?: boolean
}

const LogoMark = ({ className, title = 'Aleam', decorative }: LogoMarkProps) => {
    const a11y = decorative
        ? ({ 'aria-hidden': true } as const)
        : ({ role: 'img', 'aria-label': title } as const)

    return (
        <svg className={className} viewBox="0 0 500 500" xmlns="http://www.w3.org/2000/svg" {...a11y}>
            <g transform="translate(0,500) scale(0.1,-0.1)">
                <path pathLength={1} d={LOGO_PATH} />
            </g>
        </svg>
    )
}

export default LogoMark
