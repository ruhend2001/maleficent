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
   start: async (m, {
      conn
   }) => {
      if (!db.settings?.auto_down || m.isBot || global.isCommandMsg?.(m)) return
      {
         const fbLink = m.text?.match(/(?:https?:\/\/)?(?:www\.)?(?:facebook\.com|fb\.gg)\/[^\s]+/)?.[0];
         if (fbLink) {
            if (withPrefix(m.text, 'fb|facebook|fbdl')) return
            if (db.users[m.sender].limit < 0) return m.reply(mess.limit);
            m.react('🕒');
            const res = await fetchJSON(`${host}/api/fbdl?url=${fbLink}&key=${key}`)
            if (!res.data) throw res
            await conn.sendFile(m.chat, res.data.video.hd || res.data.video.sd, 'Facebook', m)
            db.users[m.sender].limit -= 3
            m.reply(limit_message.replace('%limit', 3))
         }
         const igLink = m.text?.match(/(https?:\/\/(?:www\.)?instagram\.[a-z\.]{2,6}\/[\w\-\.]+(\/[^\s]*)?)/)?.[0]
         if (igLink) {
            if (withPrefix(m.text, 'ig|instagram|insta|igdl')) return
            if (db.users[m.sender].limit < 0) return m.reply(mess.limit);
            m.react('🕘')
            const res = await fetchJSON(`${host}/api/igdl?url=${igLink}&key=${key}`)
            if (!res?.data?.status) throw res
            const data = res.data.media
            for await (let v of data) {
               const mime = (await fromBuffer(await toBuffer(v))).mime
               if (/video/.test(mime)) {
                  await conn.sendFile(m.chat, v, '', m);
               } else {
                  const buffer = await toBuffer(v)
                  const inputPath = `tmp/${Date.now()}.webp`;
                  await fs.promises.writeFile(inputPath, buffer)
                  const outPath = `tmp/${Date.now() + 2}.jpg`;
                  await fs.promises.writeFile(outPath, buffer)
                  await new Promise(async (resolve, reject) => {
                     await exec(`ffmpeg -i ${inputPath} ${outPath} -y`, (err) => {
                        if (err) reject(err);
                        else resolve();
                     })
                  })
                  await conn.sendFile(m.chat, outPath, '', m);
               }
            }
            db.users[m.sender].limit -= 3
            m.reply(limit_message.replace('%limit', 3));
         }
         const ttLink = /(http(?:s)?:\/\/)?(?:www\.)?(?:tiktok\.com\/@[^\/]+\/video\/(\d+))|(http(?:s)?:\/\/)?vm\.tiktok\.com\/([^\s&]+)|(http(?:s)?:\/\/)?vt\.tiktok\.com\/([^\s&]+)/g;
         if (ttLink.test(m.text)) {
            if (withPrefix(m.text, 'tt|tiktok|ttdl')) return
            if (db.users[m.sender].limit < 0) return m.reply(mess.limit);
            const tiktokLinks = m.text?.match(ttLink);
            for (let tiktokLink of tiktokLinks) {
               m.react('🕒');
               const data = await getVideo(tiktokLink)
               if (data.isVideo) {
                  await conn.sendFile(m.chat, data.buffer, makeCaption(data), m)
               } else {
                  const slide = await getSlide(tiktokLink)
                  for (let i = 0; i < slide.images.length; i++) {
                     const jpg = await toJpg(await toBuffer(slide.images[i]), i)
                     await conn.sendFile(m.chat, jpg, '', m)
                  }
                  const mp3 = await Utils.mp3(await toBuffer(slide.music), 1.5)
                  await conn.sendFile(m.chat, mp3, 'music.mp3', m, { ptt: true })
               }
               db.users[m.sender].limit -= 3
               m.reply(limit_message.replace('%limit', 3));
            }
         }
         const linksRegex = /(http(?:s)?:\/\/)?(?:www\.)?(?:youtube\.com\/watch\?v=|youtu\.be\/)([^\s&]+)/g;
         const shortsRegex = /(http(?:s)?:\/\/)?(?:www\.)?youtube\.com\/shorts\/([^\s&]+)/g;
         const linkMatch = m.text?.match(linksRegex) || m.text?.match(shortsRegex);
         if (linkMatch) {
            if (withPrefix(m.text, 'yt|ytv|yta|ytmp3|ytmp4|play|ytmp4doc|ytvdoc')) return
            if (db.users[m.sender].limit < 0) return m.reply(mess.limit);
            m.react('⏰');
            const res = await fetchJSON(`${host}/api/ytmp4?url=${linkMatch[0]}&quality=720&key=${key}`)
            if (!res?.data) throw res
            const caption = '*YOUTUBE*\n\n' +
               `*${res.data.title}*\n` +
               `*${res.data.description}*\n\n` +
               `*Loading video sedang di kirim*`;
            await conn.adReply(m.chat, caption, res.data.thumbnail, m);
            await conn.sendFile(m.chat, res.data.link, '', m, {
               asDocument: true,
               fileName: `${res.data.title}-${res.data.quality || ''}~Ruhend-MD.mp4`,
               mimetype: 'video/mp4'
            })
            db.users[m.sender].limit -= 3;
            m.reply(limit_message.replace('%limit', 3));
         }
      }
   }
}