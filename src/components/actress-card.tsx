import Link from "next/link";

interface ActressCardProps {
  id: string;
  name: string;
  avatar: string;
  videoCount: number;
}

export function ActressCard({ id, name, avatar, videoCount }: ActressCardProps) {
  return (
    <Link href={`/actress/${id}`} className="group text-center block shrink-0">
      <div className="w-20 h-20 mx-auto rounded-full overflow-hidden border-2 border-brand-gold/30 group-hover:border-brand-gold transition-colors">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={avatar || "/placeholder-avatar.svg"} alt={name} className="w-full h-full object-cover" />
      </div>
      <p className="mt-2 text-sm text-gray-300 group-hover:text-white">{name}</p>
      <p className="text-xs text-gray-600">{videoCount}部</p>
    </Link>
  );
}
