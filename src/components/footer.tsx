export function Footer() {
  return (
    <footer className="border-t border-gray-800 bg-brand-darker mt-12">
      <div className="max-w-4xl mx-auto px-4 py-6 text-center text-gray-600 text-xs space-y-2">
        <p>
          &copy; {new Date().getFullYear()} 视频中心 · 本站所有视频资源均为正规合法内容，仅供个人收藏学习使用。
        </p>
        <p>
          本站不包含任何色情、低俗、淫秽内容，所有资源均已通过内容审核，符合国家相关法律法规。
        </p>
        <p>
          用户付费仅为资源整理与存储服务费用，下载后请在24小时内删除，版权归原作者所有。
        </p>
        <p>
          如发现侵权内容，请联系管理员处理，本站将在第一时间删除。
        </p>
      </div>
    </footer>
  );
}
