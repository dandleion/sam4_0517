'use client';

import { useState, useEffect } from 'react';
import SidebarLeft from '@/components/SidebarLeft';
import QuestionCard from '@/components/QuestionCard';
import QuestionComposer from '@/components/QuestionComposer';
import SidebarRight from '@/components/SidebarRight';

// Firebase import 추가 (데이터베이스 및 스토리지)
import { db, storage } from '@/lib/firebase';
import { collection, onSnapshot, addDoc, updateDoc, doc, arrayUnion, orderBy, query } from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';

const INITIAL_KEYWORDS = [
  { id: 'all', name: '전체' },
  { id: 'math', name: '수학' },
  { id: 'english', name: '영어' },
  { id: 'science', name: '과학' },
  { id: 'history', name: '역사' },
  { id: 'coding', name: '코딩' }
];

const INITIAL_NOTICES = [
  {
    id: 1,
    title: '🔥 중간고사 D-14',
    content: '다들 시험 공부 화이팅입니다! 서로 모르는 건 적극적으로 질문합시다.'
  },
  {
    id: 2,
    title: '📢 게시판 이용 규칙',
    content: '파이어베이스 연동이 진행되었습니다! 이제 데이터가 보존됩니다.'
  }
];

const CURRENT_USER = 'user_01'; // 테스트 유저

export default function BoardPage() {
  const [currentKeywordId, setCurrentKeywordId] = useState('all');
  const [currentKeywordName, setCurrentKeywordName] = useState('전체');
  const [questions, setQuestions] = useState([]);
  const [isFirebaseConfigured, setIsFirebaseConfigured] = useState(true);

  // 컴포넌트 마운트 시 Firebase 데이터 실시간 구독 (데이터베이스 불러오기)
  useEffect(() => {
    // 환경 변수(.env.local)가 비어있는지 확인하여 경고 표시
    if (!process.env.NEXT_PUBLIC_FIREBASE_API_KEY || process.env.NEXT_PUBLIC_FIREBASE_API_KEY.includes('여기에')) {
      setIsFirebaseConfigured(false);
      return;
    }

    // Firestore의 'questions' 컬렉션을 시간 역순(최신순)으로 실시간 가져옴
    const q = query(collection(db, 'questions'), orderBy('createdAt', 'desc'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const fetchedQuestions = snapshot.docs.map(doc => ({
        id: doc.id, // Firestore가 부여한 고유 문서 ID를 사용
        ...doc.data()
      }));
      setQuestions(fetchedQuestions);
    }, (error) => {
      console.error("Firebase 실시간 구독 에러:", error);
      alert("Firebase 연결에 실패했습니다. 설정값을 다시 확인해주세요.");
    });

    return () => unsubscribe(); // 다른 페이지로 이동 시 실시간 구독 종료
  }, []);

  // 선택한 키워드 필터링
  const filteredQuestions = currentKeywordId === 'all'
    ? questions
    : questions.filter(q => q.keywordId === currentKeywordId);

  const formatDate = (isoString) => {
    if (!isoString) return '';
    const date = new Date(isoString);
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) + ' · ' + date.toLocaleDateString();
  };

  const getAvatarUrl = (username) => `https://ui-avatars.com/api/?name=${username}&background=random&color=fff`;

  // 질문 저장 (Firebase에 업로드)
  const handleAddQuestion = async (keywordId, content, imageFile, dataUrlForPreview) => {
    if (!isFirebaseConfigured) {
      alert("Firebase 설정이 완료되지 않았습니다! .env.local 파일에 키를 입력해주세요.");
      return;
    }

    try {
      let uploadedImageUrl = null;

      // 이미지가 첨부되었다면 Storage에 먼저 안전하게 업로드
      if (imageFile) {
        // 이름이 겹치지 않게 '현재시간_원본이름' 으로 저장
        const fileRef = ref(storage, `images/${Date.now()}_${imageFile.name}`);
        const snapshot = await uploadBytes(fileRef, imageFile);
        uploadedImageUrl = await getDownloadURL(snapshot.ref); // 업로드 후 웹에서 볼 수 있는 주소 획득
      }

      // 텍스트와 사진 주소를 묶어서 Firestore(데이터베이스)에 새 문서 생성
      await addDoc(collection(db, 'questions'), {
        authorId: CURRENT_USER,
        keywordId,
        content,
        imageUrl: uploadedImageUrl, // 사진이 없으면 null 저장
        createdAt: new Date().toISOString(),
        comments: [] // 초기 댓글은 빈 배열
      });

    } catch (error) {
      console.error("질문 등록 실패:", error);
      alert("질문을 등록하는 중 오류가 발생했습니다. (Storage 규칙 등을 확인하세요)");
    }
  };

  // 댓글 저장 (Firestore의 특정 문서 업데이트)
  const handleAddComment = async (questionId, content) => {
    if (!isFirebaseConfigured) {
      alert("Firebase 설정이 완료되지 않았습니다! .env.local 파일에 키를 입력해주세요.");
      return;
    }

    try {
      const questionRef = doc(db, 'questions', questionId);
      
      const newComment = {
        id: Date.now().toString(), // 고유 ID 부여
        authorId: CURRENT_USER,
        content,
        createdAt: new Date().toISOString()
      };

      // 파이어베이스 arrayUnion 기능으로 기존 댓글 배열 안에 새 댓글만 쏙 밀어넣기
      await updateDoc(questionRef, {
        comments: arrayUnion(newComment)
      });
    } catch (error) {
      console.error("댓글 등록 실패:", error);
      alert("댓글을 등록하는 중 오류가 발생했습니다.");
    }
  };

  return (
    <div className="app-container">
      <SidebarLeft
        keywords={INITIAL_KEYWORDS}
        currentKeywordId={currentKeywordId}
        onSelectKeyword={(id, name) => {
          setCurrentKeywordId(id);
          setCurrentKeywordName(name);
        }}
      />

      <main className="main-content">
        <header className="main-header">
          <h2 id="current-keyword-title"># {currentKeywordName}</h2>
          <div className="header-tools">
            <span className="user-profile">
              <img src={`https://ui-avatars.com/api/?name=${CURRENT_USER}&background=5865F2&color=fff`} alt="avatar" className="avatar" />
              <span>{CURRENT_USER}</span>
            </span>
          </div>
        </header>

        <div className="feed-container">
          {/* 설정이 덜 된 경우 나타나는 에러 메시지 UI */}
          {!isFirebaseConfigured ? (
            <div style={{ textAlign: 'center', color: '#ff6b6b', marginTop: '40px', padding: '20px', background: 'rgba(255,107,107,0.1)', borderRadius: '8px' }}>
              <h3>⚠️ Firebase 설정값이 비어있습니다.</h3>
              <p>루트 폴더의 <code>.env.local</code> 파일을 열어 파이어베이스에서 받은 값들을 붙여넣고,<br/> 서버를 재시작해 주세요.</p>
            </div>
          ) : filteredQuestions.length === 0 ? (
            <div style={{ textAlign: 'center', color: 'var(--text-muted)', marginTop: '40px' }}>
              아직 이 주제에 대한 질문이 없습니다. 첫 질문을 남겨보세요!
            </div>
          ) : (
            filteredQuestions.map(q => (
              <QuestionCard
                key={q.id}
                question={q}
                currentUser={CURRENT_USER}
                getAvatarUrl={getAvatarUrl}
                formatDate={formatDate}
                keywords={INITIAL_KEYWORDS}
                onAddComment={handleAddComment}
              />
            ))
          )}
        </div>

        <QuestionComposer
          currentKeywordId={currentKeywordId}
          onAddQuestion={handleAddQuestion}
        />
      </main>

      <SidebarRight notices={INITIAL_NOTICES} />
    </div>
  );
}
