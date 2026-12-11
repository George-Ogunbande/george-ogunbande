// Plays a YouTube, Vimeo or direct video link. Unknown links fall back to a plain <video> tag.
function embedUrl(src: string) {
  const yt = src.match(/(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([\w-]{6,})/);
  if (yt) return `https://www.youtube-nocookie.com/embed/${yt[1]}?rel=0`;
  const vimeo = src.match(/vimeo\.com\/(?:video\/)?(\d+)/);
  if (vimeo) return `https://player.vimeo.com/video/${vimeo[1]}`;
  return null;
}

export function VideoEmbed({ src, title, className }: { src: string; title: string; className?: string }) {
  const embed = embedUrl(src);
  return (
    <div className={`ga-video${className ? ` ${className}` : ""}`}>
      {embed ? (
        <iframe src={embed} title={title} allow="accelerometer; autoplay; clipboard-write; encrypted-media; picture-in-picture; fullscreen" allowFullScreen loading="lazy" />
      ) : (
        <video src={src} controls preload="metadata" playsInline title={title} />
      )}
    </div>
  );
}
