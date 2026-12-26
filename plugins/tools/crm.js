const toCode = (v, pad = '') => {
   if (v instanceof Uint8Array) return `Buffer.from('${Buffer.from(v).toString('base64')}', 'base64')`
   if (typeof v === 'bigint') return `${v}n`
   if (v === null || typeof v !== 'object') return typeof v === 'string' ? JSON.stringify(v) : String(v)
   const next = pad + '   '
   const isArray = Array.isArray(v)
   const items = isArray
      ? v.map(x => next + toCode(x, next))
      : Object.entries(v)
         .filter(([, x]) => x !== undefined && typeof x !== 'function')
         .map(([k, x]) => `${next}${JSON.stringify(k)}: ${toCode(x, next)}`)
   const [open, close] = isArray ? ['[', ']'] : ['{', '}']
   return items.length ? `${open}\n${items.join(',\n')}\n${pad}${close}` : open + close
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
         const type = m.quoted.type === 'conversation' ? 'extendedTextMessage' : m.quoted.type
         content[type] = content[mime]
         delete content[mime]
      }
      return m.reply(`=> conn.message.send(m.chat, ${toCode(content)}, { quote: m })`)
   }
}
