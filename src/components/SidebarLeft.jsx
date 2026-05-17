export default function SidebarLeft({ keywords, currentKeywordId, onSelectKeyword }) {
  return (
    <aside className="sidebar-left">
      <h1 className="logo">Q&A Lounge</h1>
      <nav className="keyword-nav">
        <h2 className="nav-title">주제 (키워드)</h2>
        <ul id="keyword-list">
          {keywords.map((keyword) => (
            <li
              key={keyword.id}
              className={`keyword-item ${keyword.id === currentKeywordId ? 'active' : ''}`}
              onClick={() => onSelectKeyword(keyword.id, keyword.name)}
            >
              {keyword.name}
            </li>
          ))}
        </ul>
      </nav>
    </aside>
  );
}
