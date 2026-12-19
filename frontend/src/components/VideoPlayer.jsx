import { useRef } from 'react';

const youtubeId = (url) => {
  const m = url.match(/(?:youtu\.be\/|v=|embed\/)([\w-]{11})/);
  return m ? m[1] : null;
};

// Plays YouTube links in an iframe and direct video files (mp4/Cloudinary/S3) with a native player.
// Direct files support: resume position, playback speed and picture-in-picture.
export default function VideoPlayer({ url, startAt = 0, onTick, onEnded }) {
  const ref = useRef(null);
  const lastSent = useRef(0);

  if (!url) return <div className="video-empty">This lesson has no video yet.</div>;

  const yt = youtubeId(url);
  if (yt) {
    return (
      <div className="video-frame">
        <iframe
          key={url}
          src={`https://www.youtube.com/embed/${yt}?start=${Math.floor(startAt)}&rel=0`}
          title="Lecture video"
          allow="accelerometer; encrypted-media; picture-in-picture"
          allowFullScreen
        />
      </div>
    );
  }

  const report = (force) => {
    const t = ref.current?.currentTime || 0;
    if (force || Math.abs(t - lastSent.current) >= 10) {
      lastSent.current = t;
      onTick?.(Math.floor(t));
    }
  };

  return (
    <>
      <div className="video-frame">
        <video
          key={url}
          ref={ref}
          src={url}
          controls
          onLoadedMetadata={(e) => { if (startAt > 0 && startAt < e.target.duration - 5) e.target.currentTime = startAt; }}
          onTimeUpdate={() => report(false)}
          onPause={() => report(true)}
          onEnded={onEnded}
        />
      </div>
      <div className="video-tools small">
        <label htmlFor="speed" style={{ margin: 0 }}>Speed</label>
        <select id="speed" defaultValue="1" onChange={(e) => { ref.current.playbackRate = Number(e.target.value); }}>
          {[0.75, 1, 1.25, 1.5, 2].map((s) => <option key={s} value={s}>{s}x</option>)}
        </select>
        {document.pictureInPictureEnabled && (
          <button type="button" className="btn btn-ghost btn-sm" onClick={() => ref.current?.requestPictureInPicture()}>
            Picture-in-picture
          </button>
        )}
      </div>
    </>
  );
}
