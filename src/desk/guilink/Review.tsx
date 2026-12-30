import { useRef } from 'react'
import { useText } from '../kit'
import { picture } from './pictures'
import { Badge, Head, Say, type View } from './pieces'
import { active, linkOf, priceOf, twinOf, waitingTwin, yen } from './shop'
import { productName, sentence, summary } from './text'

type Props = View & { chosen: string; choose: (id: string) => void }
export default function Review({ s, act, show, chosen, choose }: Props) {
  const { lang, t } = useText()
  const detail = useRef<HTMLElement>(null)
  const o = s.orders.find((x) => x.id === chosen) ?? s.orders[0]
  const twin = o.status === 'review' ? twinOf(s, o) : undefined,
    next = waitingTwin(s, o)
  const pick = (id: string) => {
    choose(id)
    // On a phone the details sit above the list, so bring them back into view.
    const box = detail.current?.closest('.pane')
    if (box && detail.current!.getBoundingClientRect().top < box.getBoundingClientRect().top)
      box.scrollTo(0, 0)
  }
  return (
    <div className="crm">
      <Head tab="crm" />
      <ul className="list">
        {[...s.orders].reverse().map((x) => (
          <li key={x.id}>
            <button aria-pressed={x.id === o.id} onClick={() => pick(x.id)}>
              <img decoding="async" src={picture(x.product)} alt="" />
              <div>
                <b>{x.id}</b>
                <span>{productName[x.product][lang]}</span>
              </div>
              <Badge o={x} />
            </button>
          </li>
        ))}
      </ul>
      <article ref={detail}>
        <div className="top">
          <img decoding="async" src={picture(o.product)} alt="" />
          <div>
            <h3 tabIndex={-1} data-here>
              {o.id}
            </h3>
            <p>{summary(o)[lang]}</p>
            <strong>{yen(priceOf(o) * o.qty)}</strong>
          </div>
          <Badge o={o} />
        </div>
        <p className="link">{linkOf(o)}</p>
        <div className="next" aria-live="polite">
          {o.status === 'review' && (
            <button className="go" onClick={() => act({ do: 'approve', id: o.id })}>
              {t('Duyệt và cho mua', 'Approve and buy', '승인하고 구매하기')}
            </button>
          )}
          {twin ? (
            <p>
              <Say>
                {t(
                  `Đơn này trùng đường dẫn với ${twin.id}. Cứ duyệt thử, hệ thống sẽ chặn.`,
                  `This order has the same product link as ${twin.id}. Try to approve it. The system will block it.`,
                  `${twin.id} 주문과 상품 링크가 같습니다. 승인해 보면 시스템이 차단합니다.`,
                )}
              </Say>
            </p>
          ) : (
            o.status === 'review' &&
            next && (
              <p>
                <Say>
                  {t(
                    `${o.id} và ${next.id} cùng một đường dẫn. Duyệt liền cả hai để xem đơn sau bị chặn.`,
                    `${o.id} and ${next.id} have the same product link. Approve both, one right after the other, to see the second one blocked.`,
                    `${o.id}, ${next.id} 주문은 상품 링크가 같습니다. 연달아 승인하면 두 번째 주문이 차단됩니다.`,
                  )}
                </Say>
              </p>
            )
          )}
          {active(o) && next && (
            <>
              <p>
                <Say>
                  {t(
                    `${next.id} cùng đường dẫn và vẫn chờ duyệt. Duyệt ngay khi ${o.id} chưa xong để xem hệ thống chặn.`,
                    `${next.id} has the same product link and still needs approval. Approve it before ${o.id} is finished to see it blocked.`,
                    `${next.id} 주문은 상품 링크가 같고 아직 승인 대기 중입니다. ${o.id} 주문이 끝나기 전에 승인하면 차단되는 것을 볼 수 있습니다.`,
                  )}
                </Say>
              </p>
              <button className="go" onClick={() => pick(next.id)}>
                {t(
                  `Mở đơn trùng ${next.id}`,
                  `Open the duplicate ${next.id}`,
                  `중복 주문 ${next.id} 열기`,
                )}
              </button>
            </>
          )}
          {(o.status === 'queued' || o.status === 'running') && (
            <button className={next ? 'go light' : 'go'} onClick={() => show('auto')}>
              {t('Xem máy tự mua', 'Watch it being bought', '자동 구매 지켜보기')}
            </button>
          )}
          {o.status === 'check' && (
            <>
              <p>
                {t(
                  'Đã thanh toán nhưng mất kết nối nên nhân viên chưa nhận được kết quả. Chỉ cần gửi lại kết quả, không mua lần hai.',
                  'It was paid, but the connection dropped before staff got the result. Just send the result again. Nothing is bought twice.',
                  '결제는 끝났지만 연결이 끊겨 직원이 결과를 받지 못했습니다. 다시 구매하지 않고 결과만 다시 보내면 됩니다.',
                )}
              </p>
              <button className="go" onClick={() => act({ do: 'resend', id: o.id })}>
                {t('Gửi lại kết quả', 'Send the result again', '결과 다시 보내기')}
              </button>
            </>
          )}
          {o.status === 'rejected' && (
            <p>
              {t(
                'Đơn này dừng trước bước mua nên khách không bị mua hai lần.',
                'This order stopped before purchase, so the customer does not pay twice.',
                '구매 전에 중단되어 고객이 같은 상품을 두 번 사지 않습니다.',
              )}
            </p>
          )}
          {o.status === 'done' && (
            <p>
              {t(
                'Mua xong và nhân viên đã nhận kết quả.',
                'Bought, and staff received the result.',
                '구매가 끝났고 직원이 결과를 받았습니다.',
              )}
            </p>
          )}
          {o.status === 'stopped' && (
            <p>
              {t(
                'Hết hàng nên dừng trước khi thanh toán.',
                'Sold out, so it stopped before paying.',
                '품절되어 결제 전에 중단했습니다.',
              )}
            </p>
          )}
        </div>
        <h4>{t('Lịch sử đơn', 'Order history', '주문 이력')}</h4>
        <ol>
          {o.log.map((entry, i) => (
            <li key={i}>
              <Say>{sentence(entry)[lang]}</Say>
            </li>
          ))}
        </ol>
      </article>
    </div>
  )
}
