import { BOSS_HP, BOSS_PHASES, PLAYER_RANGE, clamp, dist } from './engine'

export function createBossFight() {
    return {
        entity: {
            name: 'Temple Warden',
            x: 0,
            z: -10,
            hp: BOSS_HP,
            maxHp: BOSS_HP,
            alive: true,
        },
        phase: 1,
        phaseTimer: 0,
    }
}

export function checkPhaseTransition(bossFight) {
    const pct = bossFight.entity.hp / bossFight.entity.maxHp
    if (bossFight.phase < 2 && pct < 0.66) {
        return { bossFight: { ...bossFight, phase: 2, phaseTimer: 0 }, transitioned: true, newPhase: 2 }
    }
    if (bossFight.phase < 3 && pct < 0.33) {
        return { bossFight: { ...bossFight, phase: 3, phaseTimer: 0 }, transitioned: true, newPhase: 3 }
    }
    return { bossFight, transitioned: false, newPhase: bossFight.phase }
}

export function attackBoss(player, bossFight) {
    if (!bossFight?.entity?.alive) {
        return { player, bossFight, damage: 0, killed: false, isBig: false }
    }
    const newCombo = (player.comboCount + 1) % 4
    const isBig = newCombo === 3
    const damage = 14 + player.hitsOnBoss * 0 + 6 + (isBig ? 28 : 0) + Math.floor(Math.random() * 9)
    const newHp = clamp(bossFight.entity.hp - damage, 0, bossFight.entity.maxHp)
    const killed = newHp <= 0
    const updatedPlayer = {
        ...player,
        comboCount: newCombo,
        hitsOnBoss: player.hitsOnBoss + 1,
        score: player.score + damage * (isBig ? 3 : 1),
    }
    const newEntity = { ...bossFight.entity, hp: newHp, alive: !killed }
    return {
        player: updatedPlayer,
        bossFight: { ...bossFight, entity: newEntity },
        damage,
        killed,
        isBig,
    }
}

export function generateVictoryReport(player, bossFight, turns) {
    const rank = turns <= 7 ? 'S' : turns <= 13 ? 'A' : turns <= 22 ? 'B' : 'C'
    return {
        winner: 'Hero',
        bossName: bossFight.entity.name,
        turnsToWin: turns,
        rank,
        score: player.score + (rank === 'S' ? 2500 : rank === 'A' ? 1500 : rank === 'B' ? 700 : 300),
        bossPhasesCleared: 3,
    }
}

export function updateBossAI(player, bossFight, dt) {
    const phaseData = BOSS_PHASES[bossFight.phase]
    const boss = { ...bossFight.entity }
    const next = { ...bossFight, phaseTimer: bossFight.phaseTimer + dt, entity: boss }
    if (!boss.alive) return { bossFight: next, attackNow: false }

    const dx = player.x - boss.x
    const dz = player.z - boss.z
    const d = Math.max(0.0001, Math.hypot(dx, dz))
    const nx = dx / d
    const nz = dz / d

    const speed = 3.8 * phaseData.spdMult
    const desired = d > 2.5 ? speed : speed * 0.25
    boss.x += nx * desired * dt
    boss.z += nz * desired * dt

    if (bossFight.phase >= 2 && Math.random() < phaseData.dashChance * dt) {
        boss.x += nx * 2.5
        boss.z += nz * 2.5
    }

    const inAttackRange = d <= PLAYER_RANGE + 0.8
    let attackNow = false
    if (inAttackRange && next.phaseTimer >= phaseData.atkInterval) {
        next.phaseTimer = 0
        attackNow = true
    }
    return { bossFight: next, attackNow }
}

export function getBossDamage(phase) {
    return phase === 1 ? 12 + Math.floor(Math.random() * 5)
        : phase === 2 ? 18 + Math.floor(Math.random() * 7)
            : 24 + Math.floor(Math.random() * 9)
}

