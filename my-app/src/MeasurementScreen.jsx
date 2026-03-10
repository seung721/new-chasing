 import React, { useState, useEffect, useRef } from 'react';

function MeasurementScreen({ initialMode, totalFrontTime, setTotalFrontTime, totalBackTime, setTotalBackTime, onStop, formatTime }) {
  const [mode, setMode] = useState(initialMode); // 'front' 또는 'back'
  const [isRunning, setIsRunning] = useState(true);
  const [showSwitchModal, setShowSwitchModal] = useState(false);
  
  const particlesRef = useRef(null); // 원형 파티클 컨테이너
  const flameRef = useRef(null);     // 불꽃 파티클 컨테이너

  // 1. 타이머 숫자 올리기 (1초마다)
  useEffect(() => {
    let interval;
    if (isRunning) {
      interval = setInterval(() => {
        if (mode === 'front') setTotalFrontTime(prev => prev + 1);
        else setTotalBackTime(prev => prev + 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isRunning, mode, setTotalFrontTime, setTotalBackTime]);

  // 2. 원형 파티클 생성 (spawnCircleParticle 로직)
  useEffect(() => {
    let pInterval;
    if (isRunning) {
      pInterval = setInterval(() => {
        if (!particlesRef.current) return;
        const p = document.createElement('div');
        p.className = 'c-particle';
        const angle = Math.random() * Math.PI * 2;
        const ds = 90 + Math.random() * 30;
        const de = ds + 40;
        p.style.setProperty('--sx', `${Math.cos(angle) * ds}px`);
        p.style.setProperty('--sy', `${Math.sin(angle) * ds}px`);
        p.style.setProperty('--dx', `${Math.cos(angle) * de}px`);
        p.style.setProperty('--dy', `${Math.sin(angle) * de}px`);
        particlesRef.current.appendChild(p);
        setTimeout(() => p.remove(), 1500);
      }, 350);
    }
    return () => clearInterval(pInterval);
  }, [isRunning]);

  // 3. 불꽃 효과 함수 (createFlameParticles 로직)
  const triggerFlame = () => {
    if (!flameRef.current) return;
    for (let i = 0; i < 20; i++) {
      const p = document.createElement('div');
      p.className = 'flame-particle';
      p.style.left = `${Math.random() * 100}%`;
      p.style.setProperty('--dx', `${(Math.random() - 0.5) * 100}px`);
      p.style.setProperty('--dy', `${-(Math.random() * 100 + 100)}px`);
      flameRef.current.appendChild(p);
      setTimeout(() => p.remove(), 1000);
    }
  };

  const confirmSwitch = () => {
    const newMode = mode === 'front' ? 'back' : 'front';
    if (newMode === 'back') triggerFlame();
    setMode(newMode);
    setShowSwitchModal(false);
    setIsRunning(true);
  };

  return (
    <div id="measurement-screen" className={`screen active mode-${mode}`}>
      <div className="top-bar">
        <div className="stat">
          <span className="label">앞공부 누적</span>
          <span className="value">{formatTime(totalFrontTime)}</span>
        </div>
        <div className="stat">
          <span className="label">뒷공부 누적</span>
          <span className="value">{formatTime(totalBackTime)}</span>
        </div>
      </div>

      <div className="main-timer-container">
        <h2 className="mode-label">{mode === 'front' ? '[앞공부] 측정 중' : '[뒷공부] 측정 중'}</h2>
        <div className="timer-circle-wrapper">
          <div className="ripple"></div>
          <div ref={particlesRef} className="circle-particles"></div>
          <div className="timer-circle glass-circle">
            <p className="large-time">
              {formatTime(mode === 'front' ? totalFrontTime : totalBackTime)}
            </p>
          </div>
        </div>
        <button className="glass-yb" onClick={() => setIsRunning(!isRunning)}>
          {isRunning ? '일시정지' : '계속하기'}
        </button>
        <button className="stop-btn glass-yb" onClick={onStop}>측정 종료</button>
      </div>

      <div className="bottom-bar">
        <div ref={flameRef} className="flame-container"></div>
        <button className="switch-btn glass-btn" onClick={() => { setIsRunning(false); setShowSwitchModal(true); }}>
          {mode === 'front' ? '[뒷공부]로 전환하기' : '[앞공부]로 전환하기'}
        </button>
      </div>

      {showSwitchModal && (
        <div className="modal">
          <div className="modal-content glass-panel">
            <h2>{mode === 'front' ? '[뒷공부]' : '[앞공부]'}로 전환하시겠습니까?</h2>
            <button className="glass-yb" onClick={confirmSwitch}>전환 확정</button>
            <button className="glass-yb" onClick={() => { setShowSwitchModal(false); setIsRunning(true); }}>취소</button>
          </div>
        </div>
      )}
    </div>
  );
}

export default MeasurementScreen;