'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { Icon } from '@iconify/react';
import styles from './page.module.css';

type Phase = 'lobby' | 'matching' | 'question' | 'result' | 'summary';

const QUESTIONS = [
    { q: 'What is the derivative of x²?', choices: ['2x', 'x', 'x²', '2'], correct: 0 },
    { q: 'Which planet is closest to the Sun?', choices: ['Venus', 'Mercury', 'Mars', 'Earth'], correct: 1 },
    { q: 'What does DNA stand for?', choices: ['Diatomic Nucleic Acid', 'Deoxyribonucleic Acid', 'Dynamic Nucleic Array', 'Dual Nitrogen Acid'], correct: 1 },
    { q: 'Who wrote "1984"?', choices: ['Aldous Huxley', 'Ray Bradbury', 'George Orwell', 'H.G. Wells'], correct: 2 },
    { q: 'What is the chemical symbol for Gold?', choices: ['Go', 'Gd', 'Au', 'Ag'], correct: 2 },
];

export default function DuelPage() {
    const [phase, setPhase] = useState<Phase>('lobby');
    const [qIndex, setQIndex] = useState(0);
    const [timer, setTimer] = useState(15);
    const [myScore, setMyScore] = useState(0);
    const [oppScore, setOppScore] = useState(0);
    const [selected, setSelected] = useState<number | null>(null);
    const [showCorrect, setShowCorrect] = useState(false);

    // Matching animation
    useEffect(() => {
        if (phase === 'matching') {
            const t = setTimeout(() => {
                setPhase('question');
                setQIndex(0);
                setTimer(15);
                setMyScore(0);
                setOppScore(0);
            }, 2000);
            return () => clearTimeout(t);
        }
    }, [phase]);

    // Question timer
    useEffect(() => {
        if (phase !== 'question' || showCorrect) return;
        if (timer <= 0) { handleAnswer(-1); return; }
        const t = setInterval(() => setTimer(prev => prev - 1), 1000);
        return () => clearInterval(t);
    }, [phase, timer, showCorrect]);

    const handleAnswer = useCallback((choiceIdx: number) => {
        if (showCorrect) return;
        setSelected(choiceIdx);
        setShowCorrect(true);

        const correct = QUESTIONS[qIndex].correct;
        const isCorrect = choiceIdx === correct;
        const oppCorrect = Math.random() > 0.4; // mock opponent

        if (isCorrect) setMyScore(s => s + 100 + timer * 10);
        if (oppCorrect) setOppScore(s => s + 100 + Math.floor(Math.random() * 100));

        setTimeout(() => {
            setShowCorrect(false);
            setSelected(null);
            if (qIndex < QUESTIONS.length - 1) {
                setQIndex(i => i + 1);
                setTimer(15);
            } else {
                setPhase('summary');
            }
        }, 1500);
    }, [qIndex, showCorrect, timer]);

    // Lobby
    if (phase === 'lobby') {
        return (
            <div className={styles.page}>
                <div className={styles.lobby}>
                    <Icon icon="mdi:sword" width={40} className={styles.lobbyIcon} />
                    <h2 className={styles.lobbyTitle}>Knowledge Duels</h2>
                    <p className={styles.lobbySub}>Challenge an opponent to a quiz battle. Answer faster for more points!</p>
                    <div className={styles.lobbyStats}>
                        <div className={styles.lobbyStat}>
                            <span className={styles.lobbyStatNum}>5</span>
                            <span>Questions</span>
                        </div>
                        <div className={styles.lobbyStat}>
                            <span className={styles.lobbyStatNum}>15s</span>
                            <span>Per Question</span>
                        </div>
                        <div className={styles.lobbyStat}>
                            <span className={styles.lobbyStatNum}>XP</span>
                            <span>Reward</span>
                        </div>
                    </div>
                    <button className={styles.startBtn} onClick={() => setPhase('matching')}>
                        <Icon icon="mdi:sword-cross" width={18} /> Find Opponent
                    </button>
                </div>
            </div>
        );
    }

    // Matching
    if (phase === 'matching') {
        return (
            <div className={styles.page}>
                <div className={styles.matching}>
                    <div className={styles.matchPlayer}>
                        <Icon icon="mdi:account-circle" width={48} />
                        <span>You</span>
                    </div>
                    <div className={styles.matchVs}>
                        <Icon icon="mdi:sword-cross" width={28} className={styles.vsIcon} />
                        <span>VS</span>
                    </div>
                    <div className={styles.matchPlayer}>
                        <div className={styles.matchSpinner}>
                            <Icon icon="mdi:loading" width={48} className={styles.spinning} />
                        </div>
                        <span>Finding...</span>
                    </div>
                </div>
            </div>
        );
    }

    // Summary
    if (phase === 'summary') {
        const won = myScore > oppScore;
        const xpEarned = won ? 50 : 15;
        return (
            <div className={styles.page}>
                <div className={styles.summary}>
                    <div className={`${styles.resultBadge} ${won ? styles.resultWin : styles.resultLose}`}>
                        <Icon icon={won ? 'mdi:trophy' : 'mdi:emoticon-sad-outline'} width={32} />
                        <h2>{won ? 'Victory!' : 'Defeat'}</h2>
                    </div>
                    <div className={styles.scoreBoard}>
                        <div className={styles.scorePlayer}>
                            <span className={styles.scoreName}>You</span>
                            <span className={styles.scoreNum}>{myScore}</span>
                        </div>
                        <div className={styles.scoreDivider}>—</div>
                        <div className={styles.scorePlayer}>
                            <span className={styles.scoreName}>Rival</span>
                            <span className={styles.scoreNum}>{oppScore}</span>
                        </div>
                    </div>
                    <div className={styles.xpReward}>
                        <Icon icon="mdi:star-four-points" width={16} />
                        +{xpEarned} XP earned
                    </div>
                    <button className={styles.startBtn} onClick={() => setPhase('lobby')}>
                        <Icon icon="mdi:refresh" width={16} /> Play Again
                    </button>
                </div>
            </div>
        );
    }

    // Question
    const question = QUESTIONS[qIndex];
    return (
        <div className={styles.page}>
            <div className={styles.battleHud}>
                <div className={styles.hudPlayer}>
                    <span>You</span>
                    <span className={styles.hudScore}>{myScore}</span>
                </div>
                <div className={styles.hudCenter}>
                    <span className={styles.hudQ}>{qIndex + 1}/{QUESTIONS.length}</span>
                    <div className={`${styles.hudTimer} ${timer <= 5 ? styles.timerDanger : ''}`}>{timer}</div>
                </div>
                <div className={styles.hudPlayer}>
                    <span>Rival</span>
                    <span className={styles.hudScore}>{oppScore}</span>
                </div>
            </div>

            <div className={styles.questionCard}>
                <h3 className={styles.questionText}>{question.q}</h3>
                <div className={styles.choiceGrid}>
                    {question.choices.map((choice, i) => {
                        let cls = styles.choiceBtn;
                        if (showCorrect && i === question.correct) cls += ' ' + styles.choiceCorrect;
                        if (showCorrect && i === selected && i !== question.correct) cls += ' ' + styles.choiceWrong;
                        return (
                            <button key={i} className={cls} onClick={() => handleAnswer(i)} disabled={showCorrect}>
                                <span className={styles.choiceLabel}>{String.fromCharCode(65 + i)}</span>
                                {choice}
                            </button>
                        );
                    })}
                </div>
            </div>
        </div>
    );
}
