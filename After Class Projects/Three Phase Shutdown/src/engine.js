export const clamp = (v, min, max) => Math.max(min, Math.min(max, v))
export const dist = (ax, az, bx, bz) => Math.hypot(ax - bx, az - bz)

export const PLAYER_MAX_HP = 180
export const PLAYER_SPEED = 9
export const PLAYER_RANGE = 3.2

export const BOSS_HP = 320
export const BOSS_PHASES = {
    1: { label: 'PHASE I', color: '#ff6247', atkInterval: 1.25, spdMult: 1.05, dashChance: 0.00 },
    2: { label: 'PHASE II', color: '#b45cff', atkInterval: 0.95, spdMult: 1.35, dashChance: 0.18 },
    3: { label: 'PHASE III', color: '#ff9f1a', atkInterval: 0.72, spdMult: 1.72, dashChance: 0.33 },
}
export const RANK_COLORS = { S: '#f0d060', A: '#49d86a', B: '#57a9ff', C: '#a0a7b2' }

export function makePlayer() {
    return {
        x: 0, z: 11,
        hp: PLAYER_MAX_HP, maxHp: PLAYER_MAX_HP,
        score: 0, hitsOnBoss: 0, comboCount: 0,
        attackCd: 0, hurtCd: 0, dead: false,
    }
}

export function damagePlayer(player, rawDamage) {
    if (player.hurtCd > 0 || player.dead) return player
    const hp = clamp(player.hp - rawDamage, 0, player.maxHp)
    return { ...player, hp, hurtCd: 0.55, dead: hp <= 0 }
}

export function healPlayer(player, amount) {
    return { ...player, hp: clamp(player.hp + amount, 0, player.maxHp) }
}

