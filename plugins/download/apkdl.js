const fetch = require('node-fetch')
const tools = require('../../lib/src/apk/fix-link.js')
const MAX_LIST = 50
exports.default = {
   tags: 'download',
   help: ['apk'],
   command: ['apk', 'apkdl'],
   start: async (m, {
      conn,
      text,
      prefix,
      command
   }) => {
      if (!text) return m.reply(`Masukan apk yang ingin di cari contoh ${prefix + command} facebook lite`);
      m.react('🕒')
      const res = await (await fetch(tools.api(5, '/apps/search', {
         query: text,
         limit: 50
      }))).json()
      const result = (res?.datalist?.list || [])
         .filter(v => v.package && v.file?.path)
         .slice(0, MAX_LIST)
         .map(v => ({
            name: v.name,
            id: v.package,
            icon: v.icon,
            updated: v.updated,
            dllink: v.file.path
         }))
      if (!result.length) return m.reply(`❗APK *${text}* tidak ditemukan, coba kata kunci lain`)
      db.users[m.sender].apk = {
         keyword: text,
         time: Date.now(),
         list: result
      }
      let teks = `silahkan pilih apk nya dan balas dengan angka contoh  1\n\n`
      teks += result.map((v, i) => `${i + 1}. *${v.name}*\n   (${v.id})`).join('\n\n')      
      m.react('🩲')
      setTimeout(() => m.reply(teks), 5000)
   }
}