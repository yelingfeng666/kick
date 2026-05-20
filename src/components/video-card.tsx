import Link from "next/link";
import { Clock } from "lucide-react";

interface VideoCardProps {
  id: string;
  title: string;
  cover: string;
  points: number;
  duration: string;
  isHot?: boolean;
  isNew?: boolean;
}

export function VideoCard({ id, title, cover, points, duration, isHot, isNew }: VideoCardProps) {
  return (
    <Link href={`/video/${id}`} className="group block">
      <div className="relative aspect-[3/4] bg-brand-card rounded overflow-hidden">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={cover || "/placeholder-cover.jpg"}
          alt={title}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
        />
        <div className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-black/90 to-transparent" />

        {isHot && (
          <span className="absolute top-2 left-2 bg-brand-red text-white text-xs px-2 py-0.5 rounded">
            HOT
          </span>
        )}
        {isNew && (
          <span className="absolute top-2 left-2 bg-orange-500 text-white text-xs px-2 py-0.5 rounded">
            NEW
          </span>
        )}

        <div className="absolute bottom-2 left-2 right-2 flex items-center justify-between">
          <div className="flex items-center gap-1 text-white/80 text-xs">
            <Clock className="h-3 w-3" />
            {duration}
          </div>
          <span className="text-brand-gold text-sm font-semibold">{points}积分</span>
        </div>
      </div>
      <h3 className="mt-2 text-sm text-gray-300 truncate group-hover:text-white">{title}</h3>
    </Link>
  );
}
