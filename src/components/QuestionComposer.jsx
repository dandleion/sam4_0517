import { useState, useRef } from 'react';

export default function QuestionComposer({ currentKeywordId, onAddQuestion }) {
  const [content, setContent] = useState('');
  const [currentImageUrl, setCurrentImageUrl] = useState(null);
  const [currentImageFile, setCurrentImageFile] = useState(null); // 원본 파일 객체(스토리지 업로드용) 저장
  const fileInputRef = useRef(null);

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setCurrentImageFile(file); // 원본 파일 객체 저장
      const reader = new FileReader();
      reader.onload = (event) => {
        setCurrentImageUrl(event.target.result); // 화면에 즉시 띄워줄 미리보기 저장
      };
      reader.readAsDataURL(file);
    }
  };

  const removeImage = () => {
    setCurrentImageUrl(null);
    setCurrentImageFile(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (content.trim() === '' && !currentImageFile) return;

    if (currentKeywordId === 'all') {
      alert('질문을 등록할 구체적인 과목(키워드)을 왼쪽에서 먼저 선택해주세요!');
      return;
    }

    // 파일 업로드를 위해 onAddQuestion에 원본 파일(currentImageFile)도 함께 전달
    onAddQuestion(currentKeywordId, content.trim(), currentImageFile, currentImageUrl);
    setContent('');
    removeImage();
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e);
    }
  };

  return (
    <div className="composer-container">
      <form onSubmit={handleSubmit} className="composer-form">
        <div className="composer-inputs">
          <textarea
            id="question-input"
            placeholder="현재 주제에 대해 모르는 것을 질문해보세요! (Enter로 줄바꿈, Shift+Enter로 전송)"
            value={content}
            onChange={(e) => setContent(e.target.value)}
            onKeyDown={handleKeyDown}
          ></textarea>
          <div className="composer-actions">
            <label htmlFor="image-upload" className="icon-button" title="사진 첨부">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect>
                <circle cx="8.5" cy="8.5" r="1.5"></circle>
                <polyline points="21 15 16 10 5 21"></polyline>
              </svg>
            </label>
            <input
              type="file"
              id="image-upload"
              accept="image/*"
              style={{ display: 'none' }}
              ref={fileInputRef}
              onChange={handleImageChange}
            />
            <button type="submit" className="primary-button">질문 등록</button>
          </div>
        </div>
        
        {currentImageUrl && (
          <div className="image-preview-container">
            <img id="image-preview" src={currentImageUrl} alt="첨부 미리보기" />
            <button type="button" className="remove-image-btn" onClick={removeImage}>×</button>
          </div>
        )}
      </form>
    </div>
  );
}
