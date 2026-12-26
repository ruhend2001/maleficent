exports.default = {
   tags: 'download',
   help: ['pinterest', 'pin', 'pint'],
   command: ['pinterest', 'pin', 'pint'],
   start: async (m, {
      conn, 
      text,
      prefix,
      command
  }) => {
      if (!text) return m.reply(`contoh: ${prefix+command} Input Query`)
      m.react('🕒')
      const data = await fetchJSON(`${host}/api/pinterest?q=${text}&key=${key}`);
      if (data?.status !== 200) throw data
      const images = data.data;
      await conn.adReply(m.chat, wait, cover, m);
      for await (let i of images) await conn.sendFile(m.chat, i, '', m)
   },
   limit: 2
}