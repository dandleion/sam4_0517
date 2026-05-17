export default function SidebarRight({ notices }) {
  return (
    <aside className="sidebar-right">
      <h2 className="sidebar-title">공지사항</h2>
      <div className="notice-list">
        {notices.map((notice) => (
          <div key={notice.id} className="notice-card">
            <div className="notice-title">{notice.title}</div>
            <div className="notice-content">{notice.content}</div>
          </div>
        ))}
      </div>
    </aside>
  );
}
