(() => {
  'use strict'

  // S = entrance, X = vault, 1–3 = clues, . = coin, Q = shield, a–c = bots.
  const layouts = [
    [
      "#######################",
      "#  . 1   .         .  #",
      "# ##### ##### ####### #",
      "#S       ###     2    #",
      "# ### ####### ### ### #",
      "#.     .   .         .#",
      "### ##### ##### ##### #",
      "#  Q #       .   #   X#",
      "# ##### ### ####### # #",
      "#  .         #   a    #",
      "# ### ### ##### ##### #",
      "#        3       .    #",
      "#######################"
    ],
    [
      "#######################",
      "#S .     . #     2    #",
      "# ### ### ### ### ### #",
      "#      #     . #     .#",
      "# # ##### ### ##### # #",
      "#  1 .     #   .     X#",
      "### ### ####### ### ###",
      "#        .     a   .  #",
      "# ### ##### ##### ### #",
      "#  .   ### Q #   .    #",
      "# # ####### ### ### # #",
      "#    . b       3   .  #",
      "#######################"
    ],
    [
      "#######################",
      "#.  #  1#  .#   #.  # #",
      "# # # # # # # # # # # #",
      "# ## .###. Q  ###b   .#",
      "# # # # # # # # # # # #",
      "#S  #     ###.    ###2#",
      "# # # # # # # # # # # #",
      "# #  .# ### ###a  #.  #",
      "# # # # # # # # # # # #",
      "# #. ##.  #   #.### # #",
      "# # # # # # # # # # # #",
      "#   #   #3 .#   #    X#",
      "#######################"
    ],
    [
      "#######################",
      "#S .     .         .  #",
      "# ### ##### ##### ### #",
      "#  .   #   .   #   a .#",
      "# # ##### ### ##### # #",
      "#  Q # . c #   1 # .  #",
      "# ##### # ### # ##### #",
      "#  #   .   X   .   #  #",
      "# ### ##### ##### ### #",
      "#  2 . ###   ### b .  #",
      "# ### ##### ##### ### #",
      "#  .         .       3#",
      "#######################"
    ]
  ]

  const directions = {
    right: {x: 1, y: 0},
    down: {x: 0, y: 1},
    left: {x: -1, y: 0},
    up: {x: 0, y: -1}
  }
  const directionNames = Object.keys(directions)
  const opposite = {right: 'left', down: 'up', left: 'right', up: 'down'}
  const runnerSpeed = 5.7
  const botSpeeds = [2.0, 2.3, 2.6, 2.9]
  const width = 23
  const height = 13
  const at = (a, b) => a.x === b.x && a.y === b.y

  function actor(position) {
    return {
      x: position.x,
      y: position.y,
      from: null,
      to: null,
      progress: 0,
      dir: 'right'
    }
  }

  function readStage(level) {
    const chips = []
    const coins = []
    const homes = []
    let entrance, exit, shield
    const map = layouts[level].map((row, y) =>
      Array.from(row, (tile, x) => {
        const position = {x, y}
        if (tile === 'S') entrance = position
        if (tile === 'X') exit = position
        if (tile === 'Q') shield = position
        if (tile === '.') coins.push(position)
        if ('123'.includes(tile)) chips.push({...position, index: Number(tile) - 1})
        if ('abc'.includes(tile)) homes[tile.charCodeAt(0) - 97] = position
        return tile === '#' ? '#' : ' '
      }).join('')
    )
    chips.sort((a, b) => a.index - b.index)
    return {map, entrance, exit, shield, chips, coins, homes}
  }

  function walkable(map, x, y) {
    return x >= 0 && x < width && y >= 0 && y < height && map[y][x] === ' '
  }

  function canStep(map, position, direction) {
    if (!direction) return false
    const delta = directions[direction]
    return walkable(map, position.x + delta.x, position.y + delta.y)
  }

  function distanceField(map, target) {
    const distances = new Int16Array(width * height).fill(-1)
    const queue = [target]
    distances[target.y * width + target.x] = 0
    for (let i = 0; i < queue.length; i++) {
      const {x, y} = queue[i]
      const nextDistance = distances[y * width + x] + 1
      for (const delta of Object.values(directions)) {
        const nx = x + delta.x
        const ny = y + delta.y
        const key = ny * width + nx
        if (walkable(map, nx, ny) && distances[key] < 0) {
          distances[key] = nextDistance
          queue.push({x: nx, y: ny})
        }
      }
    }
    return distances
  }

  // Every turn starts exactly at a tile center. Small frame overruns carry into
  // the next tile so player and bot speeds stay steady across refresh rates.
  function advance(entity, distance, chooseDirection, onTile) {
    while (distance > 0.00001) {
      if (!entity.to) {
        const direction = chooseDirection()
        if (!direction) return
        const delta = directions[direction]
        entity.dir = direction
        entity.from = {x: entity.x, y: entity.y}
        entity.to = {x: entity.x + delta.x, y: entity.y + delta.y}
        entity.progress = 0
      }
      const step = Math.min(distance, 1 - entity.progress)
      entity.progress += step
      distance -= step
      const {from, to, progress} = entity
      entity.x = from.x + (to.x - from.x) * progress
      entity.y = from.y + (to.y - from.y) * progress
      if (progress >= 1 - 0.000001) {
        entity.x = to.x
        entity.y = to.y
        entity.to = null
        entity.from = null
        if (onTile && !onTile()) return
      }
    }
  }

  function create(canvas, options = {}) {
    if (canvas.width !== 368) canvas.width = 368
    if (canvas.height !== 208) canvas.height = 208
    const context = canvas.getContext('2d')
    context.imageSmoothingEnabled = false
    let stage, level, player, bots, score, hearts, time, elapsed, grace
    let heldShield, particles, bufferedTurn, previousTime, frameId = null
    let running = false
    let waitingForMove = true
    let finished = false
    let destroyed = false

    function hud() {
      options.onHud?.({
        score, hearts, chips: 3 - stage.chips.length, shield: heldShield
      })
    }

    function draw() {
      if (!stage || destroyed) return
      window.VaultArt.drawFrame(context, {
        map: stage.map, coins: stage.coins, chips: stage.chips, shield: stage.shield,
        player: {...player, invulnerable: grace > 0},
        bots, exit: stage.exit, unlocked: stage.chips.length === 0,
        level, time, protected: heldShield, particles
      })
    }

    function queueFrame() {
      if (running && frameId === null) frameId = requestAnimationFrame(frame)
    }

    function pause() {
      running = false
      if (frameId !== null) cancelAnimationFrame(frameId)
      frameId = null
      previousTime = null
    }

    function resume() {
      if (!stage || destroyed || finished || running) return
      running = true
      previousTime = null
      queueFrame()
    }

    function resetBot(home, kind, patrol) {
      return {...actor(home), home, kind, patrol, waypoint: 0, moving: false}
    }

    function start(nextLevel) {
      if (destroyed) return
      if (!Number.isInteger(nextLevel) || !layouts[nextLevel]) {
        throw new RangeError('Choose a level from 0 to 3.')
      }
      pause()
      level = nextLevel
      stage = readStage(level)
      player = actor(stage.entrance)
      bots = stage.homes.map((home, i) => {
        const patrol = [stage.chips[(i + 1) % 3], stage.exit, stage.chips[(i + 2) % 3], home]
        return resetBot(home, i, patrol)
      })
      score = 0
      hearts = 3
      time = 0
      elapsed = 0
      grace = 0
      particles = []
      bufferedTurn = null
      waitingForMove = true
      heldShield = false
      finished = false
      hud()
      draw()
      resume()
    }

    function move(direction) {
      if (!running || !directionNames.includes(direction)) return
      if (waitingForMove && !canStep(stage.map, player, direction)) return
      waitingForMove = false
      bufferedTurn = direction
      // Reversing is immediate, even between intersections.
      if (player.to && direction === opposite[player.dir]) {
        const previousFrom = player.from
        player.from = player.to
        player.to = previousFrom
        player.progress = 1 - player.progress
        player.dir = direction
        bufferedTurn = null
      }
    }

    function nextPlayerDirection() {
      if (canStep(stage.map, player, bufferedTurn)) {
        const turn = bufferedTurn
        bufferedTurn = null
        return turn
      }
      return canStep(stage.map, player, player.dir) ? player.dir : null
    }

    function nextBotDirection(bot) {
      let target = bot.patrol[bot.waypoint]
      if (at(bot, target)) {
        bot.waypoint = (bot.waypoint + 1) % bot.patrol.length
        target = bot.patrol[bot.waypoint]
      }
      const phase = (elapsed + bot.kind * 3) % 15
      const near = Math.abs(player.x - bot.x) + Math.abs(player.y - bot.y) < 4 + level
      if (elapsed > 6 && near && phase < 3 + level) {
        target = {x: Math.round(player.x), y: Math.round(player.y)}
      }
      const costs = distanceField(stage.map, target)
      let choices = directionNames.filter(dir => canStep(stage.map, bot, dir))
      if (bot.moving && choices.length > 1) {
        choices = choices.filter(dir => dir !== opposite[bot.dir])
      }
      function cost(dir) {
        const delta = directions[dir]
        return costs[(bot.y + delta.y) * width + bot.x + delta.x]
      }
      choices.sort((a, b) => cost(a) - cost(b))
      bot.moving = true
      return choices[0]
    }

    function burst(position, color) {
      for (let i = 0; i < 8; i++) {
        const angle = i * Math.PI / 4
        particles.push({
          x: position.x, y: position.y, vx: Math.cos(angle) * 1.5,
          vy: Math.sin(angle) * 1.5, life: 1, color
        })
      }
    }

    function enterTile() {
      const coin = stage.coins.findIndex(item => at(item, player))
      if (coin >= 0) {
        stage.coins.splice(coin, 1)
        score += 10
        burst(player, '#ffd468')
        options.onSound?.('coin')
        hud()
      }
      if (stage.shield && at(stage.shield, player)) {
        stage.shield = null
        heldShield = true
        burst(player, '#64ffbc')
        options.onSound?.('shield')
        hud()
      }
      const clue = stage.chips.findIndex(item => at(item, player))
      if (clue >= 0) {
        const [item] = stage.chips.splice(clue, 1)
        score += 100
        burst(player, '#83e9ff')
        hud()
        options.onSound?.('chip')
        waitingForMove = true
        bufferedTurn = null
        pause()
        draw()
        options.onChip?.(item.index)
        return false
      }
      if (!stage.chips.length && at(stage.exit, player)) {
        finished = true
        pause()
        options.onSound?.('vault')
        draw()
        options.onBoss?.()
        return false
      }
      return true
    }

    function collide() {
      if (options.relaxed || grace > 0) return
      const bot = bots.find(enemy => Math.hypot(player.x - enemy.x, player.y - enemy.y) < 0.56)
      if (!bot) return
      if (heldShield) {
        heldShield = false
        grace = 2
        burst(player, '#78f5bc')
        options.onSound?.('block')
        hud()
        return
      }
      hearts--
      hud()
      if (!hearts) {
        finished = true
        pause()
        options.onSound?.('loss')
        draw()
        options.onLoss?.()
        return
      }
      player = actor(stage.entrance)
      bots = bots.map(enemy => resetBot(enemy.home, enemy.kind, enemy.patrol))
      bufferedTurn = null
      waitingForMove = true
      grace = 3
      burst(player, '#ff9464')
      options.onSound?.('hit')
    }

    function frame(now) {
      frameId = null
      if (!running || destroyed) return
      const dt = previousTime === null ? 0 : Math.max(0, Math.min(0.05, (now - previousTime) / 1000))
      previousTime = now
      time += dt
      for (const particle of particles) {
        particle.x += particle.vx * dt
        particle.y += particle.vy * dt
        particle.life -= dt * 2.6
      }
      particles = particles.filter(particle => particle.life > 0)
      if (!waitingForMove) {
        elapsed += dt
        grace = Math.max(0, grace - dt)
        advance(player, runnerSpeed * dt, nextPlayerDirection, enterTile)
        if (!running || finished || destroyed) return
        for (const bot of bots) {
          advance(bot, (botSpeeds[level] + bot.kind * 0.08) * dt, () => nextBotDirection(bot))
        }
        collide()
      }
      if (!running || finished || destroyed) return
      draw()
      queueFrame()
    }

    function destroy() {
      pause()
      destroyed = true
      stage = null
    }

    return {start, move, pause, resume, destroy}
  }

  window.VaultEngine = {create}
})()
