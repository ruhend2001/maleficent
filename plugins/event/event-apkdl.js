const fetch = require('node-fetch')
const EXPIRE = 60 * 1000
const LIMIT_COST = 1
async function fileSize(url) {
   try {
      const r = await fetch(url, { method: 'HEAD' })
      const c = parseInt(r.headers.get('content-length'))
      if (!isNaN(c)) {
         const u = ['B', 'KB', 'MB', 'GB']
         let i = 0, b = c
         while (b >= 1024 && i < 3) b /= 1024, i++
         return b.toFixed(2) + ' ' + u[i]
      }
   } catch { }
   return '-'
}
exports.default = {
   start: async (m, {
      conn
   }) => {
      if (!m?.text || m.isBot) return
      const user = db.users[m.sender]
      const state = user?.apk
      if (!state) return
      if (!/^\d{1,2}$/.test(m.text.trim())) return
      if (Date.now() - state.time > EXPIRE) {
         delete user.apk
         return
      }
      const item = state.list[parseInt(m.text.trim()) - 1]
      if (!item) return m.reply(`❗Pilih angka antara 1 - ${state.list.length}`)
      user.limit = Number.isFinite(Number(user.limit)) ? Number(user.limit) : 0
      if (user.limit < LIMIT_COST) return m.reply(mess.limit + `\n*Limit Kamu Tersisa ${user.limit}*`)
      user.limit -= LIMIT_COST
      m.react('🕒')
      try {
         let caption = `𝐀𝐏𝐊 𝐃𝐎𝐖𝐍𝐋𝐎𝐀𝐃\n\n`
         caption += `Nama : ${item.name}\n`
         caption += `Update : ${item.updated}\n`
         caption += `Nama Paket : ${item.id}\n`
         caption += `Size : ${await fileSize(item.dllink)}\n\n`
         caption += `*Sending File...*`
         await conn.adReply(m.chat, caption, item.icon || cover, m)
         await conn.sendFile(m.chat, item.dllink, '', m, {
            asDocument: true,
            fileName: item.name + '.apk',
            mimetype: 'application/vnd.android.package-archive'
         })
         m.reply(limit_message.replace('%limit', LIMIT_COST))
      } catch (e) {
         user.limit += LIMIT_COST
         console.error(e)
         m.reply(`❗Gagal download *${item.name}*, limit kamu dikembalikan. Coba lagi.`)
      }
   }
}