exports.default = {
   tags: 'sticker',
   help: ['saudio', 'sa'],
   command: ['saudio', 'sa', 'stickeraudio', 'stikeraudio'],
   start: async (m, {
      conn,
      prefix,
      command
   }) => {
      const caption = `*STIKER AUDIO* 🔊\n\nBalas *video yang ada suaranya* atau kirim video dengan caption *${prefix + command}*\n\n• Video ada audio → jadi stiker + suara\n• Video tanpa audio / gambar → otomatis jadi stiker biasa\n• maksimal 10 detik`
      const target = m.quoted ? m.quoted : m
      const mime = String(target?.mtype || '')
      if (!/(video|image|webp)/.test(mime)) throw caption
      m.react('🕒')
      const file = await target.download()
      const res = await conn.sendStickerAudio(m.chat, file, m, {
         packname: setting.botName,
         author: `${setting.footer}\ncreated : \n${waktu.tanggal}\n${waktu.time} ${waktu.suasana}`
      })
      if (!res?.withAudio) await m.reply('Media ini tidak ada audionya, jadi dikirim sebagai stiker biasa 🙏')
   },
   limit: 2
}