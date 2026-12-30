import { describe, expect, it } from 'vitest'
import { blanks, mailLink, tooLong } from './letter'

const read = (link: string) => new URLSearchParams(link.slice(link.indexOf('?')))

describe('the letter', () => {
  it('keeps every character of the subject and the message', () => {
    const subject = 'Dự án A&B? 100% #1',
      body = 'Chào Đạt,\nBạn rảnh lúc 9:00+07 không?\n안녕하세요 & cảm ơn = "nhé"'
    const link = mailLink('me@example.com', subject, body)
    expect(link).not.toMatch(/[\s"]/)
    expect(read(link).get('subject')).toBe(subject)
    expect(read(link).get('body')).toBe(body.replace(/\n/g, '\r\n'))
  })
  it('does not double the line breaks of text pasted from Windows', () => {
    expect(read(mailLink('a@b.c', '', 'one\r\ntwo')).get('body')).toBe('one\r\ntwo')
  })
  it('does not let the subject add another recipient', () => {
    const link = mailLink('me@example.com', 'Hi&cc=else@example.com', '')
    expect(read(link).get('cc')).toBeNull()
  })
  it('warns when a mail app may cut the message', () => {
    expect(tooLong(mailLink('a@b.c', 'Hi', 'Xin chào'))).toBe(false)
    expect(tooLong(mailLink('a@b.c', 'Hi', 'ệ'.repeat(230)))).toBe(true)
  })
  it('counts what is still to be filled in', () => {
    expect(blanks('Tôi là [tên] ở [công ty].')).toBe(2)
    expect(blanks('Tôi là Lan [] ở đây.')).toBe(0)
  })
})
