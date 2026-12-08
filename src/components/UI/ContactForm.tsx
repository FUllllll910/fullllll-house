import { useState, type FormEvent } from 'react'
import emailjs from '@emailjs/browser'
import { emailjsConfig, isEmailjsReady, profile } from '@/data/profile'

type Status = 'idle' | 'sending' | 'success' | 'error'

/**
 * 联系表单
 * 配置 EmailJS 环境变量后直接发信；未配置时降级为唤起本地邮件客户端（mailto），
 * 并将草稿内容自动填入正文，保证任何部署环境下都可用。
 */
export function ContactForm() {
  const [status, setStatus] = useState<Status>('idle')
  const [errorMsg, setErrorMsg] = useState('')

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const form = e.currentTarget
    const data = new FormData(form)
    // 蜜罐字段：有值则静默丢弃（机器人）
    if (data.get('website')) return

    const name = String(data.get('name') || '').trim()
    const email = String(data.get('email') || '').trim()
    const message = String(data.get('message') || '').trim()
    if (!name || !email || !message) return

    setStatus('sending')
    setErrorMsg('')

    if (isEmailjsReady) {
      try {
        await emailjs.send(
          emailjsConfig.serviceId!,
          emailjsConfig.templateId!,
          { from_name: name, reply_to: email, message },
          { publicKey: emailjsConfig.publicKey },
        )
        setStatus('success')
        form.reset()
      } catch {
        setStatus('error')
        setErrorMsg('发送失败，请稍后再试，或直接点击下方邮箱地址。')
      }
    } else {
      // 降级方案：mailto 草稿
      const subject = encodeURIComponent(`来自 FUllllll's House — ${name}`)
      const body = encodeURIComponent(`${message}\n\n— ${name} (${email})`)
      window.location.href = `mailto:${profile.email}?subject=${subject}&body=${body}`
      setStatus('success')
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-3" aria-label="联系表单">
      {/* 蜜罐：对真人隐藏 */}
      <input
        type="text"
        name="website"
        tabIndex={-1}
        autoComplete="off"
        className="absolute left-[-9999px] h-0 w-0 opacity-0"
        aria-hidden="true"
      />

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <label className="block">
          <span className="overline-type mb-1.5 block" style={{ fontSize: 9 }}>
            你的名字
          </span>
          <input className="field" name="name" required maxLength={60} placeholder="旅人" autoComplete="name" />
        </label>
        <label className="block">
          <span className="overline-type mb-1.5 block" style={{ fontSize: 9 }}>
            你的邮箱
          </span>
          <input
            className="field"
            name="email"
            type="email"
            required
            maxLength={120}
            placeholder="you@sea.mail"
            autoComplete="email"
          />
        </label>
      </div>

      <label className="block">
        <span className="overline-type mb-1.5 block" style={{ fontSize: 9 }}>
          想说的话
        </span>
        <textarea
          className="field min-h-[110px] resize-y"
          name="message"
          required
          maxLength={2000}
          placeholder="风浪、合作、或者只是路过打个招呼……"
        />
      </label>

      <div className="mt-1 flex flex-wrap items-center gap-4">
        <button type="submit" className="btn-solid" disabled={status === 'sending'}>
          {status === 'sending' ? '寄出中…' : '投递到信箱'}
          <span aria-hidden="true">→</span>
        </button>
        <p className="text-xs text-[#b8b4c8]" role="status" aria-live="polite">
          {status === 'success' && (isEmailjsReady ? '已寄出！我会尽快回信。' : '已请求打开邮件应用，请在邮件应用中确认发送。')}
          {status === 'error' && errorMsg}
          {!isEmailjsReady && status === 'idle' && '未配置 EmailJS 时将唤起本地邮件客户端'}
        </p>
      </div>
    </form>
  )
}
