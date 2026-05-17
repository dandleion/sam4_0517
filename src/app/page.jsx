import Link from 'next/link';
import './landing.css';

export default function LandingPage() {
  return (
    <div className="landing-container">
      <div className="landing-content">
        {/* 생성된 픽사 스타일 이미지를 배경으로 사용 */}
        <img src="/hero-bg.png" alt="학생들이 둥글게 모여 공부하는 모습" className="landing-bg-image" />
        
        {/* 이미지 중앙 빈 공간에 배치될 텍스트와 버튼 */}
        <div className="landing-center-text">
          <h1 className="landing-title">학생 Q&A 라운지</h1>
          <p className="landing-subtitle">모르는 건 서로 묻고 답하며 함께 성장해요!</p>
          <Link href="/board" className="enter-button">
            입장하기
          </Link>
        </div>
      </div>
    </div>
  );
}
