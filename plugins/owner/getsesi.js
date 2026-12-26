const fs = require('fs');
exports.default = {
   tags: 'owner',
   help: ['sesi', 'sessi', 'getsesi'],
   command: ['sesi', 'sessi', 'getsesi'],
   start: async (m, {
      conn
   }) => {
      m.reply(`Tunggu sedang mengambil file sessi...`)
      const single = String(global.session).toLowerCase() === 'single'
      const name = single ? 'session.json' : 'creds.json'
      const file = await fs.promises.readFile(single ? './session.json' : './sessions/creds.json')
      conn.sendFile(m.chat, file, '', m, {
         asDocument: true,
         fileName: name,
         mimetype: 'application/json'
      })
   },
   owner: true,
   private: true
}