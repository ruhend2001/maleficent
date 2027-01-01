const fs = require('fs')
const { exec } = require('child_process')
const API = 'https://api.azbry.com/api/download'
const run = (cmd) => new Promise((resolve, reject) => {
   exec(cmd, (err) => err ? reject(err) : resolve())
})
const rm = (...files) => Promise.all(files.map(f => fs.promises.unlink(f).catch(() => {})))
const pickInfo = (data = {}) => ({
   region: data.region,
   title: data.title,
   author: data.author,
   username: data.username,
   comment: data.comment,
   views: data.views,
   like: data.like,
   bookmark: data.bookmark,
   published: data.published
})
const getVideo = async (url) => {
   const res = await fetchJSON(`${host}/api/ttdl?url=${encodeURIComponent(url)}&key=${key}`)
   if (res.message == "Limit Api Key Habis") throw res
   const data = res?.data
   if (!data?.video) {
      return { ...pickInfo(data), buffer: null, isVideo: false }
   }
   const buffer = await toBuffer(data.video)
   const type = await fromBuffer(buffer)
   return {
      ...pickInfo(data),
      buffer,
      isVideo: /video/.test(type?.mime || '')
   }
}
const getSlide = async (url) => {
   const { result } = await fetchJSON(`${API}/tiktokslide?url=${encodeURIComponent(url)}`)
   return {
      title: result.title,
      author: result.author,
      images: result.images,
      music: result.music
   }
}
const toJpg = async (buffer, i) => {
   const id = `${Date.now()}_${i}`
   const input = `tmp/${id}_in`
   const output = `tmp/${id}_out.jpg`
   await fs.promises.writeFile(input, buffer)
   await run(`ffmpeg -i ${input} ${output} -y`)
   const result = await fs.promises.readFile(output)
   await rm(input, output)
   return result
}
const makeCaption = (d) => {
   const rows = [
      ['Region', d.region],
      ['Description', d.title],
      ['Author', d.author],
      ['Username', d.username],
      ['Comment', d.comment],
      ['Views', d.views],
      ['Like', d.like],
      ['Bookmark', d.bookmark],
      ['Published', d.published]
   ]
   let caption = `𝐓𝐈𝐊𝐓𝐎𝐊\n`
   for (const [label, value] of rows) {
      if (value === undefined || value === null || value === '') continue
      caption += `⭔ *${label}:* ${value}\n`
   }
   caption += `${setting.botName}`
   return caption
}
exports.default = {
   tags: 'download',
   help: ['tiktok', 'titit', 'tiktokmp3'],
   command: ['tiktok', 'tiktokmp3', 'tt', 'titit', 'ttmp3', 'ttdl'],
   start: async (m, {
      conn,
      text,
      prefix,
      command
   }) => {
      try {
         switch (command) {
            case 'tiktok':
            case 'tt':
            case 'ttdl':
            case 'titit': {
               if (!text) return m.reply(`masukan tiktok contoh\n${prefix + command} ` + 'https://vm.tiktok.com/ZSqX31DxJ\nhttps://vm.tiktok.com/ZSgcbRfVA\nhttps://vt.tiktok.com/ZSqwXJ2C5/')
               m.react('🕒')
               const data = await getVideo(text)
               m.reply(data)
               if (data.isVideo) {
                  await conn.sendFile(m.chat, data.buffer, makeCaption(data), m)
               } else {
                  const slide = await getSlide(text)
                  const caption = makeCaption(slide)
                  for (let i = 0; i < slide.images.length; i++) {
                     const jpg = await toJpg(await toBuffer(slide.images[i]), i)
                     await conn.sendFile(m.chat, jpg, '', m)
                  }
                  const mp3 = await Utils.mp3(await toBuffer(slide.music), 1.5)
                  await conn.sendFile(m.chat, mp3, 'music.mp3', m, { ptt: true })
               }
            }
            break
            case 'tiktokmp3':
            case 'ttmp3': {
               if (!text) return m.reply(`Masukan link tiktok nya! \nContoh: ${prefix + command} https://vt.tiktok.com/ZSNYfYdLj`)
               await conn.adReply(m.chat, wait, cover, m)
               const data = await getVideo(text)
               const source = data.isVideo
                  ? data.buffer
                  : await toBuffer((await getSlide(text)).music)
               await conn.sendFile(m.chat, await Utils.mp3(source, 1.5), 'tiktok.mp3', m, { ptt: true })
            }
            break
         }
      } catch (e) {
         throw e
      }
   },
   limit: 2
}