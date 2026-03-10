import React, { useState, useEffect } from 'react';
import './App.css';
import MeasurementScreen from './MeasurementScreen';

function App() {
  const [currentScreen, setCurrentScreen] = useState('initial');
  const [isSelectionModalOpen, setIsSelectionModalOpen] = useState(false);
  const [selectedMode, setSelectedMode] = useState('front');
  const [theme, setTheme] = useState('default');

  const [totalFrontTime, setTotalFrontTime] = useState(0);
  const [totalBackTime, setTotalBackTime] = useState(0);

  // === 프로필 이미지 상태 추가 ===
  const [profileImage, setProfileImage] = useState(null); // base64 또는 blob URL 저장

  // === 1. [초기 로드] localStorage에서 이미지 가져오기 ===
  useEffect(() => {
    const savedImage = localStorage.getItem('profileImage');
    if (savedImage) {
      setProfileImage(savedImage); // 저장된 base64 이미지가 있다면 설정
    }
  }, []); // 딱 한 번만 실행됨

  // === 2. [이미지 선택 이벤트 Handler] ===
  const handleProfileImageChange = (event) => {
    const file = event.target.files[0]; // 선택한 파일 가져오기
    if (!file) return;

    // 이미지 파일인지 확인 (안전장치)
    if (!file.type.startsWith('image/')) {
      alert('이미지 파일만 업로드할 수 있습니다.');
      return;
    }

    const reader = new FileReader(); // 파일을 읽어주는 객체 생성

    // 파일 읽기가 완료되었을 때 실행될 로직
    reader.onloadend = () => {
      const base64String = reader.result; // 읽은 파일의 base64 데이터
      setProfileImage(base64String); // 상태 업데이트 -> 화면에 표시됨
      localStorage.setItem('profileImage', base64String); // localStorage에 저장
    };

    // 파일을 base64 문자열로 읽기 시작
    reader.readAsDataURL(file);
  };

  // === 3. [이미지 제거 기능 - 선택사항] ===
  const handleRemoveImage = () => {
    setProfileImage(null);
    localStorage.removeItem('profileImage');
  };

  // 기존 테마 및 상태 제어 useEffect (그대로 유지)
  useEffect(() => {
    document.body.className = ''; 
    if (theme !== 'default') document.body.classList.add(`theme-${theme}`);
    if (currentScreen === 'measurement') {
      document.body.classList.add('measuring');
      document.body.classList.add(`mode-${selectedMode}`);
    }
  }, [theme, currentScreen, selectedMode]);

  const formatTime = (sec) => {
    const h = Math.floor(sec / 3600).toString().padStart(2, '0');
    const m = Math.floor((sec % 3600) / 60).toString().padStart(2, '0');
    const s = (sec % 60).toString().padStart(2, '0');
    return `${h}:${m}:${s}`;
  };

  const startMeasurement = (mode) => {
    setSelectedMode(mode);
    setIsSelectionModalOpen(false);
    setCurrentScreen('measurement');
  };

  return (
    <div className="layout-shell">
      <div className="theme-selector">
        <select className="glass-select" value={theme} onChange={(e) => setTheme(e.target.value)}>
          <option value="default">Default</option>
          <option value="dark">Dark Mode</option>
          <option value="orange">Orange</option>
          <option value="skyblue">Sky Blue</option>
        </select>
      </div>

      {/* === 프로필 패널 HTML 구조 수정 === */}
      <aside className="profile-side-panel glass-panel">
        <div className={`profile-upload-top glass-card ${profileImage ? 'has-image' : ''}`}>
          
          {/* 이미지가 있을 때만 <img> 태그를 보여줌 */}
          {profileImage && (
            <img src={profileImage} alt="프로필 미리보기" id="profile-image-preview" />
          ) }

          {/* 숨겨진 실제 <input type="file"> 태그 */}
          <input 
            type="file" 
            id="profile-image-input" 
            accept="image/*" // 이미지 파일만 선택 가능하게
            onChange={handleProfileImageChange} // 파일 선택 시 함수 실행
          />

          {/* <label>을 사용해 버튼처럼 보이게 만듦 (input과 id로 연결) */}
          <label htmlFor="profile-image-input" className="profile-upload-btn glass-btn">
            {profileImage ? '이미지 변경' : '이미지 선택'}
          </label>

          {/* 이미지가 있을 때만 제거 버튼 보여줌 (선택사항) */}
          {profileImage && (
            <button className="text-btn remove-img-btn" onClick={handleRemoveImage}>제거</button>
          )}

        </div>
        <div className="profile-side-content">
          <h2>학습 대시보드</h2>
          <p>오늘의 누적 집중 시간</p>
          <div style={{marginTop: '1rem'}}>
            <p>앞공부: {formatTime(totalFrontTime)}</p>
            <p>뒷공부: {formatTime(totalBackTime)}</p>
          </div>
        </div>
      </aside>

      <div className="app-container glass-panel">
        {currentScreen === 'initial' && (
          <div id="initial-screen" className="screen">
            <h1 className="title">뒷공부Chasing</h1>
            <div className="summary-cards">
              <div className="card glass-card">
                <h2>앞공부 누적</h2>
                <div className="time-display">{formatTime(totalFrontTime)}</div>
              </div>
              <div className="card glass-card">
                <h2>뒷공부 누적</h2>
                <div className="time-display">{formatTime(totalBackTime)}</div>
              </div>
            </div>
            <button className="gg-drug" onClick={() => setIsSelectionModalOpen(true)}>
              측정 시작하기
            </button>
          </div>
        )}

        {currentScreen === 'measurement' && (
          <MeasurementScreen 
            initialMode={selectedMode} 
            totalFrontTime={totalFrontTime}
            setTotalFrontTime={setTotalFrontTime}
            totalBackTime={totalBackTime}
            setTotalBackTime={setTotalBackTime}
            formatTime={formatTime}
            onStop={() => setCurrentScreen('initial')} 
          />
        )}

        {isSelectionModalOpen && (
          <div className="modal">
            <div className="modal-content glass-panel">
              <h2>학습 모드 선택</h2>
              <div className="modal-actions">
                <button className="mode-btn front-mode glass-btn" onClick={() => startMeasurement('front')}>앞공부 시작</button>
                <button className="mode-btn back-mode glass-btn" onClick={() => startMeasurement('back')}>뒷공부 시작</button>
              </div>
              <button className="text-btn" onClick={() => setIsSelectionModalOpen(false)}>닫기</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default App;