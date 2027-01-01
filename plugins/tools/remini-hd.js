exports.default = {
   tags: 'tools',
   help: ['remini', 'hd'],
   command: ['remini', 'hd', 'hdr'],
   start: async (m, {
      conn
   }) => {
      if (/image/.test(m.quoted ? m.quoted.mtype : m.mtype)) {
         if (!m.isGroup && !m.isPremium && !m.isOwner) return m.reply('HD Di Private Chat Hanya Pengguna Premium Saja\nHubungi Owner Untuk Upgrade Ke Premium .owner');
         m.react('🕒')
         const url = await Scraper.uploadTmp(await conn.getFile(m.quoted ? m.quoted.content : m.content))
         const api = size => `${host}/api/maker/hd?url=${encodeURIComponent(url)}&size=${size}&key=${key}`
         let res = await fetch(api(m.isPremium || m.isOwner ? 'high' : 'medium'))
         if (!res.ok && res.status !== 403 && (m.isPremium || m.isOwner)) res = await fetch(api('medium'))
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
   limit: 5
}