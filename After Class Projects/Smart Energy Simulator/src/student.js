import { WORLD, clamp } from './engine'

export function applyEnemyDamage(player, totalDamage, dt) {
    return {
        ...player,
        hp: clamp(player.hp - totalDamage, 0, player.maxHp),
        hitFlash: totalDamage > 0 ? 0.18 : Math.max(0, player.hitFlash - dt),
        attackCd: Math.max(0, player.attackCd - dt)
    }
}

export function tickMessages(messages, dt) {
    return messages
        .map(m => ({ ...m, y: m.y - 28 * dt, ttl: m.ttl - dt }))
        .filter(m => m.ttl > 0)
}

export function respawnIfCleared(enemies, factory) {
    return enemies.some(e => e.alive) ? enemies : factory()
}

export function keepInsideWorld(entity, pad = 12) {
    return {
        ...entity,
        x: clamp(entity.x, pad, WORLD.width - pad),
        y: clamp(entity.y, pad, WORLD.height - pad)
    }
}

