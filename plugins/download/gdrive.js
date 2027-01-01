exports.default = {
   tags: 'download',
   help: ['googledrive'],
   command: ['googledrive', 'gdrive'],
   start: async (m, {
      conn,
      text,
      prefix,
      command
   }) => {
      if (!text) return m.reply(`Masukan Link Google Drove nya contoh ${prefix+command} https://drive.google.com/file/d/1BKaXs8uIt4_C_dEKUje-nn-XYYNOO07y/view?usp=drivesdk`)      
      const res = await fetchJSON(`${host}/api/gdrive?url=${encodeURIComponent(text)}&key=${key}`)
      m.react('🕒')
      if (!res?.data) return m.reply(res?.error || res?.message || 'Gagal mengambil file Google Drive')
      const data = res.data
      const drive = ` 𝐆𝐎𝐆𝐆𝐋𝐄 𝐃𝐑𝐈𝐕𝐄\n` +
      `Name: ${data.fileName}\n` +
      `Type: ${data.mimetype}\n` +
      `Size: ${data.fileSize}`
      await conn.adReply(m.chat, drive, cover, m)
      await conn.sendFile(m.chat, data.downloadUrl, '', m, {
         asDocument: true,
         fileName: data.fileName,
         mimetype: data.mimetype
      })
   },
   limit: 2
}