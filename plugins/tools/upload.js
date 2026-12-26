exports.default = {
   tags: 'tools',
   help: ['tourl', 'upload'],
   command: ['tourl', 'upload'],
   start: async (m, { 
      conn,
      prefix,
      command
   }) => {
      if (/image|video|audio|webp/.test(m.quoted ? m.quoted.mtype : m.mtype)) {
         const result = await Scraper.uploadPone(await conn.getFile(m?.quoted?.content ?? m.content));
         m.react('🕒')
         await conn.reply(m.chat, `Upload Berhasil √\n${result}`, m)
      } else {
         return m.reply(`Balas Media Atau Kirim Media Dengan Caption ${prefix+command}`);
      }
   },
   limit: 2
}