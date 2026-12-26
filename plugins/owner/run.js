const { runUserCode } = socket
exports.default = {
   tags: 'owner',
   help: ['run'],
   command: ['run'],
   start: async (m, {
      conn,
      sock
   }) => {
      const text = m.quoted?.text || ''
      if (!m.quoted?.key?.fromMe || !text.startsWith('=>')) return m.reply('balas pesan bot yang diawali =>')
      const code = text.slice(2).trim()
      if ((setting?.jadibot || /[\\/]jadibot[\\/]/.test(process.cwd())) && /\.\.\/\.\.\/\.\.|cd\s+["']?\.\./.test(code)) return m.reply('Maaf, tidak boleh akses workspace utama')
      try {
         m.react('🔍')
         const result = await runUserCode(code, m, sock, conn)
         if (!result) return
         return await m.reply(result)
      } catch (err) {
         return await m.reply(`❌ Kode gagal dijalankan: ${err?.message || err}`)
      }
   },
   owner: true
}
