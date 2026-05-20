import { VideoCard } from "./video-card";

interface Video {
  id: string;
  title: string;
  cover: string;
  points: number;
  duration: string;
  tags?: string;
}

export function VideoGrid({ videos }: { videos: Video[] }) {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
      {videos.map((v) => (
        <VideoCard
          key={v.id}
          id={v.id}
          title={v.title}
          cover={v.cover}
          points={v.points}
          duration={v.duration}
        />
      ))}
    </div>
  );
}
