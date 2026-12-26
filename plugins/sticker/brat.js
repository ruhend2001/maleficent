exports.default = {
   tags: 'sticker',
   help: ['brat', 'stext'],
   command: ['brat', 'stext'],
   start: async (m, {
      conn,
      text,
      prefix,
      command
   }) => {
      if (!text) return m.reply(`Kirim perintah ${prefix+command} text\ncontoh: ${prefix+command} ${setting.botName}`);
      const res = await fetch(`${host}/api/maker/brat?q=${encodeURIComponent(text)}&key=${key}`);
      const type = res.headers.get('content-type') || '';
      if (!res.ok || !type.startsWith('image/')) {
         const data = await res.json().catch(() => ({}));
         throw data
      };
      const result = await res.buffer();
      await conn.adReply(m.chat, wait, cover, m)
      await conn.sendSticker(m.chat, result, m, {
         packname: setting.botName,
         author: `${setting.footer}\ncreated : \n${waktu.tanggal}\n${waktu.time} ${waktu.suasana}`
      })
   },
   limit: 2
}