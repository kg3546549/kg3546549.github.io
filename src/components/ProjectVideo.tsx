import type { Project } from '../types/portfolio';
import './projectVideo.css';

type Video = NonNullable<Project['video']>;

export function VideoLink({ video, compact = false }: { video: Video; compact?: boolean }) {
  return <a className="project-video-link" href={'https://www.youtube.com/watch?v=' + video.youtubeId}
    target="_blank" rel="noopener noreferrer" aria-label={video.title + ' · YouTube에서 보기'}>
    {compact ? '과제 영상' : 'YouTube에서 보기'} ↗
  </a>;
}

export function ProjectVideo({ video }: { video: Video }) {
  return <figure className="project-video">
    <iframe title={video.title} src={'https://www.youtube-nocookie.com/embed/' + video.youtubeId}
      loading="lazy" referrerPolicy="strict-origin-when-cross-origin"
      allow="encrypted-media; picture-in-picture; fullscreen" allowFullScreen />
    <figcaption>
      <span>{video.channel}</span>
      <VideoLink video={video} />
    </figcaption>
  </figure>;
}
