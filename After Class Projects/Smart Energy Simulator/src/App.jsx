import React from 'react'
import GameCanvas from './GameCanvas'

export default function App() {
    return (
        <main className="app-shell">
            <section className="hero card">
                <div>
                    <p className="eyebrow">Smart Enemy Simulator</p>
                    <h1>Patrol. Chase. Attack.</h1>
                    <p className="lead">
                        Explore a compact temple ground where enemies react to your distance in real time.
                        The focus is enemy AI state switching, but the experience still feels like a game.
                    </p>
                </div>
            </section>
            <GameCanvas />
        </main>
    )
}

