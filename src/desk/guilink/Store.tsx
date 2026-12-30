import { useEffect, useRef, useState } from 'react'
import { useText } from '../kit'
import { picture } from './pictures'
import { Head, type View } from './pieces'
import { priceOf, productOf, yen, type OfferId, type ProductId } from './shop'
import { found, offerName, productName } from './text'

export default function Store({ s, act, show }: View) {
  const { lang, t } = useText()
  const [find, search] = useState(''),
    [open, look] = useState<ProductId | null>(null),
    [offer, pick] = useState<OfferId>('new'),
    [cart, toCart] = useState(false),
    [added, tell] = useState<ProductId | null>(null)
  const goods = useRef<HTMLElement>(null)
  const list = found(find)
  const count = s.cart.reduce((n, l) => n + l.qty, 0),
    total = s.cart.reduce((n, l) => n + l.qty * priceOf(l), 0)
  // The confirmation stays only while the order really is waiting.
  const sent = s.sent.filter((id) => s.orders.some((o) => o.id === id && o.status === 'review'))
  useEffect(() => {
    goods.current?.scrollTo(0, 0)
    goods.current?.closest('.pane')?.scrollTo(0, 0)
  }, [open, cart])
  useEffect(() => {
    if (!added) return
    const timer = setTimeout(() => tell(null), 2200)
    return () => clearTimeout(timer)
  }, [added])
  return (
    <div className="store" data-cart={cart || sent.length > 0}>
      <section className="goods" ref={goods}>
        <Head tab="shop">
          {!open && (
            <input
              type="search"
              value={find}
              onChange={(e) => search(e.target.value)}
              placeholder={t(
                'Tìm máy ảnh, ấm trà…',
                'Find a camera, a teapot…',
                '카메라, 찻주전자…',
              )}
              aria-label={t('Tìm sản phẩm', 'Find a product', '상품 검색')}
            />
          )}
        </Head>
        {open ? (
          <div className="item">
            <button className="back" onClick={() => look(null)}>
              <svg viewBox="0 0 12 20" aria-hidden="true">
                <path d="M10 2L2 10l8 8" />
              </svg>
              {t('Tất cả sản phẩm', 'All products', '모든 상품')}
            </button>
            <img decoding="async" src={picture(open)} alt={productName[open][lang]} />
            <div>
              <h3 tabIndex={-1} data-here>
                {productName[open][lang]}
              </h3>
              <strong>{yen(priceOf({ product: open, offer }))}</strong>
              <fieldset>
                <legend>{t('Phiên bản', 'Version', '옵션')}</legend>
                {productOf(open).offers.map((o) => (
                  <label key={o.id}>
                    <input
                      type="radio"
                      name="gl-offer"
                      checked={offer === o.id}
                      onChange={() => pick(o.id)}
                    />
                    <span>
                      {offerName[o.id][lang]}
                      <small>{yen(o.price)}</small>
                    </span>
                  </label>
                ))}
              </fieldset>
              <button
                className="go"
                onClick={() => {
                  act({ do: 'add', line: { product: open, offer, qty: 1 } })
                  tell(open)
                }}
              >
                {t('Thêm vào giỏ', 'Add to cart', '장바구니에 담기')}
              </button>
              <p className="tip">
                {t(
                  'Cùng phiên bản thì cộng số lượng. Khác phiên bản thì tách thành hai dòng.',
                  'The same version adds to the quantity. A different version gets its own line.',
                  '같은 옵션은 수량을 합치고, 다른 옵션은 별도 항목으로 담습니다.',
                )}
              </p>
            </div>
          </div>
        ) : (
          <>
            <p className="lead">
              {t(
                'GUILINK mua hộ khách Việt Nam hàng ở Nhật. Bạn thử làm khách chọn món, làm nhân viên duyệt đơn, rồi xem máy tự mua.',
                'GUILINK buys goods in Japan for customers in Vietnam. Pick something as a customer, approve the order as staff, then watch it being bought automatically.',
                'GUILINK는 베트남 고객을 대신해 일본에서 상품을 구매합니다. 고객이 되어 상품을 고르고, 직원이 되어 주문을 승인한 뒤, 자동 구매 과정을 지켜보세요.',
              )}
            </p>
            {list.length ? (
              <ul className="grid">
                {list.map((p) => {
                  const from = yen(Math.min(...p.offers.map((o) => o.price)))
                  return (
                    <li key={p.id}>
                      <button
                        onClick={() => {
                          look(p.id)
                          pick('new')
                        }}
                      >
                        <img decoding="async" src={picture(p.id)} alt="" />
                        <b>{productName[p.id][lang]}</b>
                        <span>{t(`từ ${from}`, `from ${from}`, `${from}부터`)}</span>
                      </button>
                    </li>
                  )
                })}
              </ul>
            ) : (
              <p className="none">
                {t(
                  `Không có món nào khớp “${find}”.`,
                  `Nothing matches “${find}”.`,
                  `“${find}”에 맞는 상품이 없습니다.`,
                )}{' '}
                <button className="text" onClick={() => search('')}>
                  {t('Xem tất cả', 'Show all', '모두 보기')}
                </button>
              </p>
            )}
          </>
        )}
      </section>
      <aside className="cart" aria-label={t('Giỏ hàng', 'Cart', '장바구니')}>
        {sent.length > 0 ? (
          <div className="sent" role="status">
            <h3 tabIndex={-1} data-here>
              {t(
                `Đã gửi ${sent.join(', ')}`,
                `${sent.join(', ')} sent`,
                `${sent.join(', ')} 전송 완료`,
              )}
            </h3>
            <p>
              {t(
                'Đơn đang chờ nhân viên duyệt. Giờ bạn đóng vai nhân viên.',
                'It is waiting for staff approval. Now you play the staff member.',
                '직원의 승인을 기다리고 있습니다. 이제 직원 역할을 해 보세요.',
              )}
            </p>
            <button className="go" onClick={() => show('crm', sent[0])}>
              {t('Sang duyệt đơn', 'Go to approvals', '주문 승인으로 이동')}
            </button>
            <button className="go light" onClick={() => act({ do: 'again' })}>
              {t(
                'Gửi thêm một đơn y hệt',
                'Send the same order again',
                '같은 주문 한 번 더 보내기',
              )}
            </button>
            <p className="tip">
              {t(
                'Gửi thêm đơn y hệt rồi duyệt đơn sau khi đơn đầu chưa mua xong, hệ thống sẽ chặn đơn sau.',
                'Send it again, then approve the second order before the first one is finished. The system blocks it.',
                '같은 주문을 하나 더 보내고 첫 주문이 끝나기 전에 두 번째 주문을 승인하면 차단됩니다.',
              )}
            </p>
            <button
              className="text"
              onClick={() => {
                act({ do: 'more' })
                toCart(false)
              }}
            >
              {t('Mua món khác', 'Buy something else', '다른 상품 구매하기')}
            </button>
          </div>
        ) : (
          <>
            <h3>
              {t('Giỏ hàng', 'Cart', '장바구니')}
              <button className="text shut" onClick={() => toCart(false)}>
                {t('Đóng', 'Close', '닫기')}
              </button>
            </h3>
            {s.cart.length ? (
              <ul>
                {s.cart.map((l) => {
                  const name = productName[l.product][lang],
                    version = offerName[l.offer][lang]
                  return (
                    <li key={l.product + l.offer}>
                      <img decoding="async" src={picture(l.product)} alt="" />
                      <div>
                        <b>{name}</b>
                        <span>
                          {version}, {yen(priceOf(l))}
                        </span>
                      </div>
                      <div className="qty">
                        <button
                          aria-label={
                            t('Bớt ', 'One less: ', '하나 빼기: ') + name + ', ' + version
                          }
                          onClick={() => act({ do: 'qty', line: l, by: -1 })}
                        >
                          −
                        </button>
                        <b>{l.qty}</b>
                        <button
                          disabled={l.qty > 8}
                          aria-label={t('Thêm ', 'One more: ', '하나 더: ') + name + ', ' + version}
                          onClick={() => act({ do: 'qty', line: l, by: 1 })}
                        >
                          +
                        </button>
                      </div>
                    </li>
                  )
                })}
              </ul>
            ) : (
              <p className="none">
                {t(
                  'Giỏ đang trống. Chọn một món để bắt đầu.',
                  'The cart is empty. Pick something to start.',
                  '장바구니가 비어 있습니다. 상품을 골라 시작하세요.',
                )}
              </p>
            )}
            <div className="pay">
              <p>
                {t('Tạm tính', 'Subtotal', '소계')} <b>{yen(total)}</b>
              </p>
              <button
                className="go"
                disabled={!s.cart.length}
                onClick={() => {
                  act({ do: 'submit' })
                  toCart(false)
                }}
              >
                {t('Gửi yêu cầu mua hộ', 'Send the request', '구매 요청 보내기')}
              </button>
            </div>
          </>
        )}
      </aside>
      {!cart && !sent.length && count > 0 && (
        <button className="go float" onClick={() => toCart(true)}>
          {t(
            `Xem giỏ, ${count} món`,
            `View cart, ${count} ${count === 1 ? 'item' : 'items'}`,
            `장바구니 보기, ${count}개`,
          )}
          <b>{yen(total)}</b>
        </button>
      )}
      <span className="heard" role="status">
        {added &&
          t(
            `${productName[added].vi} đã vào giỏ`,
            `${productName[added].en} is in the cart`,
            `장바구니에 담음: ${productName[added].ko}`,
          )}
      </span>
    </div>
  )
}
