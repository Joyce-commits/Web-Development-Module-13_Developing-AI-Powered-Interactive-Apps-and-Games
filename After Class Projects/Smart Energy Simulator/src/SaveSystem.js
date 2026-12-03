const KEY = 'smart_enemy_simulator_save'

export function saveGame(state) {
    try {
        localStorage.setItem(KEY, JSON.stringify(state))
        return true
    } catch {
        return false
    }
}

export function loadGame() {
    try {
        const raw = localStorage.getItem(KEY)
        return raw ? JSON.parse(raw) : null
    } catch {
        return null
    }
}

