exports.default = {
   tags: 'tools',
   help: ['removebg', 'rbg'],
   command: ['removebg', 'rbg'],
   start: async (m, {
      conn
   }) => {
      if (/image|webp/.test(m.quoted ? m.quoted.mtype : m.mtype)) {
         m.react('🕒')
         const url = await Scraper.uploadTmp(await conn.getFile(m.quoted ? m.quoted.content : m.content))
         const res = await fetch(`${host}/api/maker/removebg?url=${encodeURIComponent(url)}&key=${key}`)
         if (!res.ok || !(res.headers.get('content-type') || '').startsWith('image/')) {
            const err = await res.json().catch(() => ({}))
            throw err
         }
         const data = await res.buffer()
         await conn.sendFile(m.chat, data, '', m)
      } else {
         return m.reply('balas atau kirim gambar nya! atau stikernya')
      }
   },
   limit: 2
}