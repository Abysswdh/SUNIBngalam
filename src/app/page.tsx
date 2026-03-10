'use client';

import React, { useState, useEffect } from 'react';
import { Icon } from '@iconify/react';
import { useRouter } from 'next/navigation';
import { getProfile, createProfile } from '@/lib/store';
import styles from './page.module.css';

const FEATURES = [
  { icon: 'mdi:sword-cross', title: 'Quests', desc: 'Turn tasks into missions with XP rewards', color: '#6C63FF' },
  { icon: 'mdi:desk-lamp', title: 'Focus Room', desc: 'Pomodoro timer with energy tracking', color: '#58CC02' },
  { icon: 'mdi:shield-sword', title: 'Guilds', desc: 'Study together, raid bosses, share knowledge', color: '#FF9500' },
  { icon: 'mdi:trophy-outline', title: 'Compete', desc: 'Duels, leaderboards, and achievements', color: '#EF4444' },
];

const AVATARS = ['mdi:robot-happy', 'mdi:cat', 'mdi:owl', 'mdi:dog', 'mdi:penguin', 'mdi:panda', 'mdi:koala', 'mdi:duck'];

export default function LandingPage() {
  const router = useRouter();
  const [step, setStep] = useState<'landing' | 'name' | 'avatar'>('landing');
  const [name, setName] = useState('');
  const [selectedAvatar, setSelectedAvatar] = useState(AVATARS[0]);

  useEffect(() => {
    const profile = getProfile();
    if (profile?.onboardingComplete) router.replace('/dashboard');
  }, [router]);

  const handleStart = () => setStep('name');
  const handleNameNext = () => { if (name.trim()) setStep('avatar'); };
  const handleComplete = () => {
    createProfile(name.trim(), selectedAvatar);
    router.push('/dashboard');
  };

  if (step === 'name') {
    return (
      <div className={styles.onboard}>
        <div className={styles.onboardCard}>
          <div className={styles.stepBadge}>Step 1 of 2</div>
          <h2 className={styles.onboardTitle}>What should we call you?</h2>
          <p className={styles.onboardSub}>Choose a name for your adventure</p>
          <input className={styles.nameInput} placeholder="Your name..." value={name}
            onChange={e => setName(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && handleNameNext()}
            autoFocus maxLength={20} />
          <div className={styles.onboardActions}>
            <button className={styles.btnSecondary} onClick={() => setStep('landing')}>Back</button>
            <button className={styles.btnPrimary} onClick={handleNameNext} disabled={!name.trim()}>
              Next <Icon icon="mdi:arrow-right" width={16} />
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (step === 'avatar') {
    return (
      <div className={styles.onboard}>
        <div className={styles.onboardCard}>
          <div className={styles.stepBadge}>Step 2 of 2</div>
          <h2 className={styles.onboardTitle}>Pick your avatar</h2>
          <p className={styles.onboardSub}>This represents you on the leaderboard</p>
          <div className={styles.avatarGrid}>
            {AVATARS.map(a => (
              <button key={a} className={`${styles.avatarBtn} ${a === selectedAvatar ? styles.avatarSelected : ''}`}
                onClick={() => setSelectedAvatar(a)}>
                <Icon icon={a} width={32} height={32} />
              </button>
            ))}
          </div>
          <div className={styles.onboardActions}>
            <button className={styles.btnSecondary} onClick={() => setStep('name')}>Back</button>
            <button className={styles.btnPrimary} onClick={handleComplete}>
              <Icon icon="mdi:rocket-launch" width={16} />
              Launch Studium
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Landing page
  return (
    <div className={styles.landing}>
      <nav className={styles.landingNav}>
        <div className={styles.navBrand}>
          <Icon icon="mdi:school" width={24} />
          <span>Studium</span>
        </div>
        <button className={styles.loginLink} onClick={() => router.push('/login')}>
          Log in
        </button>
      </nav>

      <section className={styles.hero}>
        <div className={styles.heroTag}>
          <Icon icon="mdi:sword-cross" width={14} />
          Gamified Productivity
        </div>
        <h1 className={styles.heroTitle}>
          Study smarter.<br />Level up faster.
        </h1>
        <p className={styles.heroSub}>
          Turn studying into an adventure. Complete quests, earn XP,
          join guilds, and compete with friends.
        </p>
        <div className={styles.heroCta}>
          <button className={styles.btnPrimary} onClick={handleStart}>
            <Icon icon="mdi:play" width={18} />
            Get Started — it&apos;s free
          </button>
        </div>
        <p className={styles.heroHint}>
          Press <kbd>Enter</kbd> to start
        </p>
      </section>

      <section className={styles.features}>
        {FEATURES.map(f => (
          <div key={f.title} className={styles.featureCard}>
            <div className={styles.featureIcon} style={{ background: f.color + '12', color: f.color }}>
              <Icon icon={f.icon} width={22} />
            </div>
            <h3 className={styles.featureTitle}>{f.title}</h3>
            <p className={styles.featureDesc}>{f.desc}</p>
          </div>
        ))}
      </section>

      <section className={styles.social}>
        <div className={styles.socialItem}>
          <span className={styles.socialNum}>10K+</span>
          <span className={styles.socialLabel}>Students</span>
        </div>
        <div className={styles.socialItem}>
          <span className={styles.socialNum}>500K+</span>
          <span className={styles.socialLabel}>Quests completed</span>
        </div>
        <div className={styles.socialItem}>
          <span className={styles.socialNum}>1M+</span>
          <span className={styles.socialLabel}>Focus hours</span>
        </div>
      </section>

      <footer className={styles.landingFooter}>
        <p>&copy; 2026 Studium. Made for students, by students.</p>
      </footer>
    </div>
  );
}
