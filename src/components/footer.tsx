export function Footer() {
  return (
    <footer className="border-t border-gray-800 bg-brand-darker mt-12">
      <div className="max-w-7xl mx-auto px-4 py-6 text-center text-gray-600 text-xs">
        &copy; {new Date().getFullYear()} 视频中心 — 所有视频仅供个人收藏，请在24小时内删除
      </div>
    </footer>
  );
}
