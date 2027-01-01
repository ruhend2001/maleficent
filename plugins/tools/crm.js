const BYTES = /(Sha256|^mediaKey|^jpegThumbnail)$/
const toCode = (v, pad = '', key = '') => {
   if (typeof v === 'string' && BYTES.test(key)) return `Buffer.from(${JSON.stringify(v)}, 'base64')`
   if (v instanceof Uint8Array) return `Buffer.from('${Buffer.from(v).toString('base64')}', 'base64')`
   if (typeof v === 'bigint') return `${v}n`
   if (v === null || typeof v !== 'object') return typeof v === 'string' ? JSON.stringify(v) : String(v)
   const next = pad + '   '
   const isArray = Array.isArray(v)
   const items = isArray
      ? v.map(x => next + toCode(x, next))
      : Object.entries(v)
         .filter(([, x]) => x !== undefined && typeof x !== 'function')
         .map(([k, x]) => `${next}${JSON.stringify(k)}: ${toCode(x, next, k)}`)
   const [open, close] = isArray ? ['[', ']'] : ['{', '}']
   return items.length ? `${open}\n${items.join(',\n')}\n${pad}${close}` : open + close
}
const typeName = (value, mime, type) => {
   if (value?.header || value?.body || value?.nativeFlowMessage) return 'interactiveMessage'
   if (type && type !== 'conversation' && type !== 'messageContextInfo') return type
   if (mime.startsWith('text/')) return 'extendedTextMessage'
   if (mime === 'image/webp') return 'stickerMessage'
   const media = mime.split('/')[0]
   return ['image', 'video', 'audio'].includes(media) ? `${media}Message` : 'documentMessage'
}
exports.default = {
   tags: 'tools',
   help: ['crm'],
   command: ['crm'],
   start: async (m) => {
      if (!m.quoted) return m.reply('balas pesan yg mau di bongkar!')
      const content = { ...(await m.quoted.full()) }
      const mime = Object.keys(content).find(k => k.includes('/'))
      if (mime) {
         const type = typeName(content[mime], mime, m.quoted.type)
         content[type] = content[mime]
         delete content[mime]
      }
      return m.reply(`=> conn.message.send(m.chat, ${toCode(content)}, { quote: m })`)
   }
}
