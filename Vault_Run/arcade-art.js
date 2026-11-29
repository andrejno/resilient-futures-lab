/* Pixel artwork for Vault Run. Each coordinate is a logical screen pixel. */
(() => {
  'use strict'

  const tile = 16
  const streets = [
    { road: '#101826', paver: '#151e2d', scuff: '#1e2a38', dark: '#172638', lip: '#234352', face: '#305367', side: '#3f7180', light: '#679a9a', detail: '#446876', trim: '#a3a875' },
    { road: '#161423', paver: '#1a192b', scuff: '#29253b', dark: '#282237', lip: '#392e48', face: '#514164', side: '#70577c', light: '#9c819f', detail: '#67516e', trim: '#749c9e' },
    { road: '#18171e', paver: '#1d1c25', scuff: '#2d2931', dark: '#352a34', lip: '#49303e', face: '#644453', side: '#865867', light: '#b17e79', detail: '#7c5261', trim: '#93a7a1' },
    { road: '#101823', paver: '#141e2b', scuff: '#21303c', dark: '#1e2941', lip: '#293b56', face: '#394e70', side: '#536f92', light: '#8298b7', detail: '#4d6486', trim: '#77b9ae' }
  ]

  const foxColours = {
    k: '#452e38', d: '#9e4333', o: '#e77635', a: '#ffab4a', h: '#ffd188',
    c: '#ffe8b5', w: '#fff4d9', n: '#242a3b', t: '#39b8aa', l: '#9cf0c4',
    j: '#39616b', s: '#264452', b: '#d8a05b'
  }
  const foxRight = [
    '......k...k.....',
    '.....kok.kok....',
    '.....kcckoak....',
    '.....kodaaook...',
    '....kdoaahaaok..',
    '...kdoaaoaanaak.',
    '...kdoacoaccwnk.',
    '.a.kdocccccck...',
    'acc.kkccwcck....',
    '.cootttllltk....',
    '.oddoojsttk.....',
    '..kdookjjbk.....',
    '...kkksjssk.....',
    '.....sdksdk.....',
    '....kddkkddk....'
  ]
  const foxFront = [
    '....k.....k.....',
    '...kak...kak....',
    '...kcckkkcck....',
    '...koaaaahok....',
    '..kdoaaaaaaok...',
    '..koanoaanaok...',
    '..koccaaccwok...',
    '...kcccnccck....',
    '.ca.kkccckk.....',
    '.cokttlltttk....',
    '..odkjssttk.....',
    '..dokjjbbjk.....',
    '...kkkjssjk.....',
    '.....kdkkdk.....',
    '....kddkkddk....'
  ]
  const foxBack = [
    '....k.....k.....',
    '...kok...kok....',
    '...kaokkkook....',
    '...koaahaaok....',
    '..kdoaaaaaaok...',
    '..kdoaooooook...',
    '..kddoooooodk...',
    '...kddoooodk....',
    '....kkdddkk.....',
    '..ttttlllttk....',
    '.tt.kjoobojk....',
    '...ckjbbbdjk....',
    '..ccoojssjk.....',
    '...ooddkkdk.....',
    '....kddkkddk....'
  ]

  const foxRunning = {
    right: [...foxRight.slice(0, 12), '...kkksjssk.....', '....kddkkddk....', '...kddk...kddk..'],
    down: [...foxFront.slice(0, 12), '...kkkjssjk.....', '....kddkksk.....', '...kddk.kddk....'],
    up: [...foxBack.slice(0, 12), '..ccoojssjk.....', '...ooddkksk.....', '...kddk.kddk....']
  }

  const botSprites = [
    [
      '......s.......','......s..a....','...dfffdss....','..dhhhhhhfd...',
      '..fhhfffffd...','.dknnnnnnnkd..','.dkellellekd..','..knnnnnnnk...',
      '...dffhffd....','..dfdfdddfd...','..kskkkkssk...','..kk....kk....'
    ],
    [
      '...a......a...','...sfdddffs...','..dhhhhhhhhd..','.dhhffffffhhd.',
      '.dfknnnnnnkfd.','..kellnnllek..','..knnnnnnnnk..','...dfffhffd...',
      '..dfddffddfd..','.kssksssskdsk.','..kk......kk..'
    ],
    [
      '....a...a.....','....sdffs.....','...dfffhffd...','..dnhhhhhfnd..',
      '.dfknnnnnnkfd.','.dfkellelekfd.','..dknnnnnnkd..','...fffhhfff...',
      '...dfdffdfd...','..kskssssksk..','..kk......kk..'
    ]
  ]
  const botColours = [
    { k:'#29263a', n:'#30243c', s:'#705365', d:'#ae4c60', f:'#e86571', h:'#ffa093', e:'#fedc97', l:'#fff0c1', a:'#ffe393' },
    { k:'#25273a', n:'#322441', s:'#694d7c', d:'#924b9c', f:'#be6dc4', h:'#eda4df', e:'#ffe095', l:'#fff1be', a:'#ffce89' },
    { k:'#222c3f', n:'#292741', s:'#52647c', d:'#4f74a5', f:'#6e9dc0', h:'#acd5dd', e:'#ffbe8b', l:'#fff1bf', a:'#ffce80' }
  ]
  const pix = (c, colour, x, y, w = 1, h = 1) => {
    c.fillStyle = colour
    c.fillRect(x, y, w, h)
  }

  function stamp(c, image, colours, x, y, flip = false) {
    for (let j = 0; j < image.length; j++) {
      const row = image[j]
      for (let i = 0; i < row.length; i++) {
        const colour = colours[row[i]]
        if (colour) pix(c, colour, x + (flip ? row.length - i - 1 : i), y + j)
      }
    }
  }

  function randomTile(x, y) {
    return (Math.imul(x + 19, 374761393) ^ Math.imul(y + 71, 668265263)) >>> 0
  }

  function floorTile(c, x, y, p) {
    const r = randomTile(x, y)
    const px = x * tile
    const py = y * tile
    if (r % 4 === 1) pix(c, p.paver, px + 1, py + 1, 14, 14)
    if (r % 7 === 2) {
      pix(c, p.scuff, px + 2, py + 5, 3)
      pix(c, p.scuff, px + 12, py + 12, 1, 2)
    }
    if (r % 17 === 5) {
      for (let k = 0; k < 4; k++) pix(c, p.scuff, px + 3 + 2 * k, py + 11, 1, 2)
    }
  }

  function wallTile(c, map, x, y, p, level) {
    const isWall = (i, j) => map[j]?.[i] === '#'
    const left = !isWall(x - 1, y)
    const right = !isWall(x + 1, y)
    const top = !isWall(x, y - 1)
    const bottom = !isWall(x, y + 1)
    const px = x * tile
    const py = y * tile
    const l = left ? 1 : 0
    const t = top ? 1 : 0
    const w = tile - l - (right ? 1 : 0)
    const h = tile - t - (bottom ? 1 : 0)

    pix(c, p.face, px + l, py + t, w, h)
    if (left) {
      pix(c, p.dark, px, py + t + 1, 1, h - 1)
      pix(c, p.side, px + 1, py + t + 1, 1, h - 2)
    }
    if (right) {
      pix(c, p.dark, px + 15, py + t + 1, 1, h - 1)
      pix(c, p.lip, px + 14, py + t + 1, 1, h - 2)
    }
    if (top) {
      pix(c, p.light, px + l + (left ? 1 : 0), py + 1, w - (left ? 1 : 0) - (right ? 1 : 0))
      pix(c, p.side, px + l, py + 2, w)
    }
    if (bottom) {
      pix(c, p.side, px + l, py + 11, w)
      pix(c, p.lip, px + l, py + 12, w, 2)
      pix(c, p.dark, px + l, py + 14, w, 2)
      if ((x + y) % 4 === 0 && w > 8) pix(c, p.detail, px + 4, py + 12, 2)
    }
    // Inset joins across large wall masses keep long runs visually connected.
    const r = randomTile(x, y)
    if (r % 6 === 1) {
      pix(c, p.detail, px + 5, py + 5, 5)
      pix(c, p.detail, px + 10, py + 6, 1, 2)
    } else if (r % 9 === 4) {
      pix(c, p.lip, px + 4, py + 5, 7, 4)
      if (level === 1 || level === 3) {
        pix(c, p.trim, px + 5, py + 6)
        pix(c, p.detail, px + 7, py + 6, 3)
      } else {
        for (let k = 0; k < 3; k++) pix(c, p.detail, px + 5 + 2 * k, py + 6, 1, 2)
      }
    }
    const decor = randomTile(x + 4, y + 3) % 37
    if (decor === 9 || decor === 15) {
      // Each district has its own rooftop fixtures, kept dim beside pickups.
      const ox = px + 4
      const oy = py + 3
      if (level === 0) {
        pix(c, p.dark, ox, oy, 8, 6)
        pix(c, p.detail, ox + 1, oy + 1, 6)
        pix(c, p.trim, ox + 2, oy + 2, 3)
        pix(c, p.side, ox + 2, oy + 4, 4)
      } else if (level === 1) {
        pix(c, p.light, ox + 3, oy, 2)
        pix(c, p.detail, ox + 2, oy + 1, 1, 2)
        pix(c, p.detail, ox + 5, oy + 1, 1, 2)
        pix(c, p.dark, ox + 3, oy + 2, 2, 4)
        pix(c, p.trim, ox + 2, oy + 5, 4)
      } else if (level === 2) {
        pix(c, p.dark, ox, oy + 2, 8, 5)
        pix(c, p.side, ox + 1, oy + 1, 6, 4)
        pix(c, p.detail, ox + 2, oy, 4)
        pix(c, p.trim, ox + 2, oy + 2, 2)
        pix(c, p.light, ox + 3, oy + 6, 4)
      } else {
        pix(c, p.dark, ox, oy, 8, 7)
        for (let k = 0; k < 3; k++) {
          pix(c, p.trim, ox + 1, oy + 1 + 2 * k)
          pix(c, p.detail, ox + 3, oy + 1 + 2 * k, 4)
        }
      }
    }
    const onRim = x === 0 || x === map[0].length - 1 || y === 0 || y === map.length - 1
    if (onRim && (x * 2 + y) % 11 === 0) {
      pix(c, p.dark, px + 5, py + 5, 6, 3)
      pix(c, p.trim, px + 6, py + 6, 2)
      pix(c, p.side, px + 9, py + 6)
    }
  }

  let backdrop = null
  function getBackdrop(c, map, level) {
    if (backdrop && backdrop.map === map && backdrop.level === level) return backdrop.surface
    const surface = c.canvas.ownerDocument
      ? c.canvas.ownerDocument.createElement('canvas')
      : new OffscreenCanvas(map[0].length * tile, map.length * tile)
    surface.width = map[0].length * tile
    surface.height = map.length * tile
    const b = surface.getContext('2d')
    const palette = streets[level] || streets[0]
    pix(b, palette.road, 0, 0, surface.width, surface.height)
    for (let y = 0; y < map.length; y++) {
      for (let x = 0; x < map[y].length; x++) {
        if (map[y][x] === '#') wallTile(b, map, x, y, palette, level)
        else floorTile(b, x, y, palette)
      }
    }
    backdrop = { map, level, surface }
    return surface
  }

  function drawCoin(c, x, y, time) {
    const narrow = Math.floor(time * 5) % 8 >= 6
    const w = narrow ? 3 : 5
    x = x - Math.floor(w / 2)
    pix(c, '#6f4538', x + 1, y - 3, w - 2, 7)
    pix(c, '#976032', x, y - 2, w, 5)
    pix(c, '#ffd17a', x + 1, y - 3, w - 2)
    pix(c, '#f1b04d', x, y - 2, w - 1, 4)
    pix(c, '#fff1bc', x, y - 1, 1, 2)
    if (!narrow) pix(c, '#c37c37', x + 2, y - 1, 1, 3)
  }

  function drawChip(c, x, y, time, index = 0) {
    const lift = Math.sin(time * 3 + index) > 0.15 ? 1 : 0
    y -= lift
    const dim = '#4d426f'
    const violet = '#9b78d2'
    const lilac = '#d6a8fc'
    for (let k = -3; k <= 3; k += 3) {
      pix(c, violet, x + k, y - 6, 1, 2)
      pix(c, violet, x + k, y + 5, 1, 2)
      pix(c, violet, x - 6, y + k, 2)
      pix(c, violet, x + 5, y + k, 2)
    }
    pix(c, dim, x - 5, y - 4, 11, 9)
    pix(c, lilac, x - 4, y - 5, 9, 11)
    pix(c, lilac, x - 5, y - 4, 11, 9)
    pix(c, '#655588', x - 4, y - 4, 9, 9)
    pix(c, '#34465b', x - 3, y - 3, 7, 7)
    // A single lightning stroke reads clearly in a moving corridor.
    pix(c, '#a5ffdd', x, y - 3, 3)
    pix(c, '#a5ffdd', x - 1, y - 2, 3, 2)
    pix(c, '#6eded1', x - 2, y, 5)
    pix(c, '#6eded1', x, y + 1, 2)
    pix(c, '#6eded1', x - 1, y + 2, 2)
    if (Math.floor(time * 2 + index) % 4 === 0) pix(c, '#fff6ff', x - 4, y - 4, 2)
  }

  function drawShield(c, x, y, time) {
    y -= Math.sin(time * 3) > .55 ? 1 : 0
    const mint = '#80ebc7'
    const blue = '#237f84'
    pix(c, mint, x - 2, y - 6, 5)
    pix(c, mint, x - 5, y - 5, 11, 6)
    pix(c, mint, x - 4, y + 1, 9, 2)
    pix(c, mint, x - 3, y + 3, 7)
    pix(c, mint, x - 2, y + 4, 5)
    pix(c, mint, x - 1, y + 5, 3)
    pix(c, blue, x - 3, y - 4, 7, 6)
    pix(c, blue, x - 2, y + 2, 5)
    pix(c, blue, x - 1, y + 3, 3)
    pix(c, '#d2fff0', x - 1, y - 3, 2, 5)
    pix(c, '#d2fff0', x - 2, y - 2, 5, 2)
  }

  function drawVault(c, x, y, open, time) {
    const l = x - 7
    const t = y - 7
    const edge = open ? '#84e9c5' : '#bd9c74'
    const side = open ? '#469784' : '#806b66'
    pix(c, '#202435', l, t + 1, 15, 13)
    pix(c, side, l + 1, t, 13, 15)
    pix(c, edge, l + 1, t, 13, 2)
    pix(c, edge, l, t + 2, 2, 11)
    pix(c, '#596173', l + 2, t + 2, 11, 11)
    pix(c, '#303646', l + 3, t + 3, 9, 9)
    pix(c, side, l, t + 13, 15)
    for (const dx of [2, 12]) {
      pix(c, '#e2e3bd', l + dx, t + 1)
      pix(c, '#33384a', l + dx, t + 13)
    }
    if (open) {
      pix(c, '#182d3a', l + 3, t + 3, 9, 9)
      pix(c, '#27605e', l + 3, t + 3, 2, 9)
      const a = Math.floor(time * 4) % 3
      pix(c, '#80f6c5', l + 6, t + 4 + a, 3)
      pix(c, '#80f6c5', l + 5, t + 5 + a)
      pix(c, '#80f6c5', l + 9, t + 5 + a)
      pix(c, '#4f998e', l + 7, t + 10)
    } else {
      pix(c, '#a7a4a1', l + 4, t + 5, 7, 5)
      pix(c, '#a7a4a1', l + 5, t + 4, 5, 7)
      pix(c, '#3d4858', l + 5, t + 6, 5, 3)
      pix(c, '#3d4858', l + 6, t + 5, 3, 5)
      pix(c, '#d1b589', l + 7, t + 6, 1, 3)
      pix(c, '#d1b589', l + 6, t + 7, 3)
      pix(c, '#ffd2a2', l + 7, t + 7)
    }
  }

  function drawFox(c, x, y, dir, time, invulnerable, hasShield, stride = false) {
    pix(c, '#0b1220', x - 5, y + 5, 11, 2)
    if (hasShield) {
      const p = Math.floor(time * 5) % 3
      pix(c, '#75e8c7', x - 8, y - 3 + p, 1, 4)
      pix(c, '#75e8c7', x + 8, y - p, 1, 4)
      pix(c, '#a0ffdb', x - 3 + p, y - 8, 4)
      pix(c, '#75e8c7', x - p, y + 7, 4)
    }
    const facing = dir === 'left' ? 'right' : dir
    const image = stride ? foxRunning[facing] || foxRight : facing === 'up' ? foxBack : facing === 'down' ? foxFront : foxRight
    c.save()
    if (invulnerable && Math.floor(time * 8) % 2) c.globalAlpha = .55
    stamp(c, image, foxColours, x - 8, y - 8, dir === 'left')
    c.restore()
  }

  function drawBot(c, x, y, kind, time) {
    const id = kind % botSprites.length
    const image = botSprites[id]
    pix(c, '#0a1220', x - 5, y + 5, 11, 2)
    const bob = Math.sin(time * 5 + kind * 2) > .45 ? -1 : 0
    stamp(c, image, botColours[id], x - 7, y - 6 + bob)
    if (Math.floor(time * 6 + kind) % 2 === 0) {
      pix(c, botColours[id].h, x - 4, y + 4 + bob)
      pix(c, botColours[id].h, x + 4, y + 4 + bob)
    }
  }

  const centre = n => Math.round(n * tile) + tile / 2

  function drawFrame(c, state) {
    const { map, level, time, player, exit, bots, chips, coins } = state
    c.imageSmoothingEnabled = false
    c.drawImage(getBackdrop(c, map, level), 0, 0)
    drawVault(c, centre(exit.x), centre(exit.y), state.unlocked, time)
    for (const item of coins) drawCoin(c, centre(item.x), centre(item.y), time + (item.x + item.y) * .16)
    for (const chip of chips) drawChip(c, centre(chip.x), centre(chip.y), time, chip.index)
    if (state.shield) drawShield(c, centre(state.shield.x), centre(state.shield.y), time)
    for (const bot of bots) drawBot(c, centre(bot.x), centre(bot.y), bot.kind, time)
    const step = (player.x + player.y) % 1
    drawFox(c, centre(player.x), centre(player.y), player.dir, time, player.invulnerable, state.protected, step > .18 && step < .68)
    for (const p of state.particles || []) {
      c.globalAlpha = Math.max(0, Math.min(1, p.life))
      pix(c, p.color, centre(p.x), centre(p.y), 2, 2)
    }
    c.globalAlpha = 1
  }

  const heart = [
    '..ddd...ddd..', '.dlffdddfffd.', 'dlhhfffffffdd', 'dlhfffffffffd',
    'dfffffffffffd', '.dfffffffffd.', '..dffffeeed..', '...dffeeed...',
    '....deeed....', '.....ded.....', '......d......'
  ]
  const trophy = [
    '...hhhhhhh...', '...laaaagd...', '.hhlaaaagdhh.', 'lg.laaaagd.gl',
    'lg.laaaagd.gl', '.gdlaaaggddg.', '..gdhaagddg..', '....dhaad....',
    '.....hgd.....', '.....hgd.....', '....lgggd....', '...laaaagd...',
    '..dgggggggd..'
  ]

  function drawIcon(canvas, name) {
    const c = canvas.getContext('2d')
    canvas.width = 20
    canvas.height = 20
    c.imageSmoothingEnabled = false
    if (name === 'fox') drawFox(c, 10, 10, 'right', 0, false, false)
    if (name === 'bot') drawBot(c, 10, 10, 0, 0)
    if (name === 'coin') drawCoin(c, 10, 10, 0)
    if (name === 'chip') drawChip(c, 10, 10, 0)
    if (name === 'shield') drawShield(c, 10, 10, 0)
    if (name === 'vault') drawVault(c, 10, 10, false, 0)
    if (name === 'heart') stamp(c, heart, { d:'#934454', l:'#ffb297', f:'#fa786f', h:'#ffe6ba', e:'#db5760' }, 3, 5)
    if (name === 'trophy') stamp(c, trophy, { h:'#ffedac', l:'#ffd078', a:'#f5b255', g:'#c98946', d:'#936445' }, 3, 3)
  }

  window.VaultArt = { drawFrame, drawIcon }
})()
