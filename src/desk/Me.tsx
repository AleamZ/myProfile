import { cv, modeLink } from '../v6/catalog'
import { useText, type AppProps } from './kit'

export default function Me({ open }: Pick<AppProps, 'open'>) {
  const { t } = useText()
  return (
    <div className="me">
      <h1>
        Nguyen <br />
        Tien Dat
      </h1>
      <h2>Creative Frontend Developer</h2>
      <p>
        {t(
          'Tôi xây dựng ứng dụng web, quy trình tự động và trải nghiệm 3D tương tác. Các dự án bên dưới đều dùng thử được ngay.',
          'I build production web apps, automation workflows and interactive 3D experiences. You can try every project below.',
          '웹 앱, 자동화 워크플로 및 인터랙티브 3D 경험을 만듭니다. 아래 프로젝트는 모두 직접 써 볼 수 있습니다.',
        )}
      </p>
      <div>
        <button className="go" onClick={() => open('guilink')}>
          {t('Mở GUILINK', 'Open GUILINK', 'GUILINK 열기')}
        </button>
        <a className="go light" href={cv} download>
          {t('Tải CV', 'Download CV', '이력서 받기')}
        </a>
        <a className="more" href={modeLink(true)}>
          {t('Hồ sơ nhanh', 'Quick profile', '간단 프로필')}
        </a>
      </div>
    </div>
  )
}
