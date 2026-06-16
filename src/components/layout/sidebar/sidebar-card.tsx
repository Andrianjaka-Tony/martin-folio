import { VideoProject } from "@/types/project.type";
import { mediaUrl } from "@/lib/media";

type Props = {
  video: VideoProject;
};
export function SidebarCard({ video }: Props) {
  return (
    <div className="project-card relative w-full" style={{ aspectRatio: 232 / 220, opacity: 0 }}>
      <img
        src={mediaUrl(video.placeholder)}
        alt={video.title}
        className="w-full object-cover"
        style={{ aspectRatio: 232 / 220 }}
      />

      <div className="absolute top-0 left-0 h-full w-full bg-linear-to-t from-black to-transparent flex items-end">
        <p className="p-2">{video.title}</p>
      </div>
    </div>
  );
}
