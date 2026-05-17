import { useState } from 'react';

export default function QuestionCard({ question, currentUser, getAvatarUrl, formatDate, keywords, onAddComment }) {
  const [commentText, setCommentText] = useState('');

  const avatarUrl = question.authorId === currentUser
    ? `https://ui-avatars.com/api/?name=${question.authorId}&background=5865F2&color=fff`
    : getAvatarUrl(question.authorId);

  const keywordName = keywords.find(k => k.id === question.keywordId)?.name || '알수없음';

  const handleCommentSubmit = (e) => {
    if (e.key === 'Enter' && commentText.trim() !== '') {
      onAddComment(question.id, commentText.trim());
      setCommentText(''); // 전송 후 댓글창 비우기
    }
  };

  return (
    <div className="question-card">
      <div className="card-header">
        <img src={avatarUrl} alt="avatar" className="avatar" />
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: '8px' }}>
            <span className="author-name">{question.authorId}</span>
            <span style={{ color: 'var(--accent-color)', fontSize: '0.75rem', fontWeight: 'bold' }}>
              [{keywordName}]
            </span>
          </div>
          <span className="timestamp">{formatDate(question.createdAt)}</span>
        </div>
      </div>
      
      <div className="card-content">{question.content}</div>
      
      {question.imageUrl && (
        <img src={question.imageUrl} alt="첨부 이미지" className="card-image" />
      )}
      
      <div className="comments-section">
        {question.comments.map(c => {
          const cAvatar = c.authorId === currentUser
            ? `https://ui-avatars.com/api/?name=${c.authorId}&background=5865F2&color=fff`
            : getAvatarUrl(c.authorId);
          return (
            <div key={c.id} className="comment">
              <img src={cAvatar} alt="avatar" className="avatar" />
              <div className="comment-content-wrapper">
                <div className="comment-header">
                  <span className="comment-author">{c.authorId}</span>
                  <span className="timestamp">{formatDate(c.createdAt)}</span>
                </div>
                <div className="comment-content">{c.content}</div>
              </div>
            </div>
          );
        })}
        <div className="comment-input-area">
          <input
            type="text"
            className="comment-input"
            placeholder="댓글을 남겨보세요... (Enter 키로 입력)"
            value={commentText}
            onChange={(e) => setCommentText(e.target.value)}
            onKeyDown={handleCommentSubmit}
          />
        </div>
      </div>
    </div>
  );
}
