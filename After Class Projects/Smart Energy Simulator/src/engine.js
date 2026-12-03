export const WORLD = { width: 960, height: 600 }
export const PLAYER = { speed: 240, radius: 14, maxHp: 140 }

export const ENEMY_TYPES = {
    SCOUT: { name: 'Scout', hp: 44, atk: 9, spd: 92, detect: 180, attack: 30, color: '#7ef0ff', xp: 18 },
    BRUTE: { name: 'Brute', hp: 90, atk: 16, spd: 58, detect: 160, attack: 34, color: '#ff8f66', xp: 34 },
    SHADOW: { name: 'Shadow', hp: 56, atk: 12, spd: 110, detect: 220, attack: 28, color: '#c69aff', xp: 26 }
}

export const clamp = (v, min, max) => Math.max(min, Math.min(max, v))
export const dist = (ax, ay, bx, by) => Math.hypot(bx - ax, by - ay)

export function createPlayer() {
    return {
        x: WORLD.width / 2,
        y: WORLD.height / 2,
        radius: PLAYER.radius,
        hp: PLAYER.maxHp,
        maxHp: PLAYER.maxHp,
        attackCd: 0,
        hitFlash: 0,
        score: 0,
        potions: 3,
        kills: 0,
        savedAt: null
    }
}

export function createEnemy(type, x, y) {
    const s = ENEMY_TYPES[type]
    return {
        id: `${type}_${x}_${y}_${Math.random().toString(36).slice(2, 7)}`,
        type,
        x,
        y,
        homeX: x,
        homeY: y,
        hp: s.hp,
        maxHp: s.hp,
        angle: Math.random() * Math.PI * 2,
        patrolTimer: 0,
        state: 'patrol',
        attackTimer: 0,
        alive: true,
        hitFlash: 0
    }
}

export function seedEnemies() {
    return [
        createEnemy('SCOUT', 160, 160),
        createEnemy('BRUTE', 800, 120),
        createEnemy('SHADOW', 180, 480),
        createEnemy('SCOUT', 820, 470),
        createEnemy('BRUTE', 480, 120),
        createEnemy('SHADOW', 500, 500)
    ]
}

export function movePlayer(player, keys, dt) {
    const vx = (keys.d || keys.ArrowRight ? 1 : 0) - (keys.a || keys.ArrowLeft ? 1 : 0)
    const vy = (keys.s || keys.ArrowDown ? 1 : 0) - (keys.w || keys.ArrowUp ? 1 : 0)
    const m = Math.hypot(vx, vy) || 1
    const speed = PLAYER.speed * dt
    return {
        ...player,
        x: clamp(player.x + (vx / m) * speed, player.radius, WORLD.width - player.radius),
        y: clamp(player.y + (vy / m) * speed, player.radius, WORLD.height - player.radius)
    }
}

export function updateEnemy(enemy, player, dt) {
    if (!enemy.alive) return { enemy, damage: 0 }
    const stats = ENEMY_TYPES[enemy.type]
    const d = dist(enemy.x, enemy.y, player.x, player.y)
    let next = { ...enemy, hitFlash: Math.max(0, enemy.hitFlash - dt) }
    let damage = 0

    if (d <= stats.detect) {
        next.state = d <= stats.attack ? 'attack' : 'chase'
        if (next.state === 'chase') {
            const dx = (player.x - enemy.x) / (d || 1)
            const dy = (player.y - enemy.y) / (d || 1)
            next.x += dx * stats.spd * dt
            next.y += dy * stats.spd * dt
            next.attackTimer = 0
        } else {
            next.attackTimer += dt
            if (next.attackTimer >= 0.9) {
                next.attackTimer = 0
                damage = stats.atk
            }
        }
    } else {
        next.state = 'patrol'
        next.patrolTimer += dt
        if (next.patrolTimer >= 2.2) {
            next.patrolTimer = 0
            next.angle = Math.random() * Math.PI * 2
        }
        const nx = next.x + Math.cos(next.angle) * 36 * dt
        const ny = next.y + Math.sin(next.angle) * 36 * dt
        if (dist(nx, ny, next.homeX, next.homeY) < 90) {
            next.x = clamp(nx, 18, WORLD.width - 18)
            next.y = clamp(ny, 18, WORLD.height - 18)
        }
    }
    return { enemy: next, damage }
}

export function attackEnemies(player, enemies) {
    if (player.attackCd > 0) return { player, enemies, messages: [] }
    const range = 80
    const messages = []
    let kills = 0
    const nextEnemies = enemies.map(enemy => {
        if (!enemy.alive) return enemy
        const d = dist(player.x, player.y, enemy.x, enemy.y)
        if (d > range) return enemy
        const dmg = 16 + Math.floor(Math.random() * 12)
        const hp = Math.max(0, enemy.hp - dmg)
        const killed = hp === 0
        if (killed) kills += 1
        messages.push({ x: enemy.x, y: enemy.y - 20, text: `${killed ? '💥' : '⚔️'} ${dmg}`, ttl: 0.8 })
        return { ...enemy, hp, alive: !killed, state: killed ? 'down' : enemy.state, hitFlash: 0.18 }
    })
    return {
        player: {
            ...player,
            attackCd: 0.35,
            score: player.score + kills * 25,
            kills: player.kills + kills
        },
        enemies: nextEnemies,
        messages
    }
}

export function usePotion(player) {
    if (player.potions <= 0 || player.hp >= player.maxHp) return player
    return {
        ...player,
        hp: Math.min(player.maxHp, player.hp + 40),
        potions: player.potions - 1
    }
}

