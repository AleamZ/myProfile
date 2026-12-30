import { content } from '../../v3/educationText'
import greenwich from '../../v3/logos/greenwich.svg'
import { places } from '../../v3/places'
import { useText, type AppProps } from '../kit'

export default function Education({
  open,
  showJob,
}: {
  open: AppProps['open']
  showJob: (id: string) => void
}) {
  const { lang, t } = useText(),
    text = content[lang]
  const trip = places.find((p) => p.id === 'kuala-lumpur')!
  const steps = [
    { when: '2020', name: text.tabs[0], story: text.start },
    {
      when: 'Kuala Lumpur',
      name: text.tabs[1],
      story: trip.story[lang],
      label: t('Xem trên bản đồ', 'See it on the map', '지도에서 보기'),
      show: () => open('journey', trip.id),
    },
    {
      when: '06/2024',
      name: text.tabs[2],
      story: text.work,
      label: t('Xem công việc này', 'See this job', '경력 보기'),
      show: () => showJob('amazing-tech'),
    },
  ]
  return (
    <>
      <div className="pf-school">
        <img src={greenwich} width="76" height="76" alt="" />
        <div>
          <h3>{text.school} (FPT)</h3>
          <p>
            {text.major}, <span style={{ whiteSpace: 'nowrap' }}>2020 – 2024</span>
          </p>
        </div>
      </div>
      <ol className="pf-steps">
        {steps.map((step) => (
          <li key={step.name}>
            <h4>{step.name}</h4>
            <p className="pf-when">{step.when}</p>
            <p>{step.story}</p>
            {step.show && (
              <button className="go light" onClick={step.show}>
                {step.label}
              </button>
            )}
          </li>
        ))}
      </ol>
    </>
  )
}
