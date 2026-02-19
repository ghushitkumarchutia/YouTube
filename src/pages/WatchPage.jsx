import { useState, useEffect, useCallback } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { BiLike, BiDislike } from "react-icons/bi";
import { RiShareForwardLine } from "react-icons/ri";
import { MdOutlinePlaylistAdd } from "react-icons/md";
import { PiDotsThreeBold } from "react-icons/pi";
import { TbScissors } from "react-icons/tb";
import { BsDownload } from "react-icons/bs";

const API_KEY = import.meta.env.VITE_RAPID_API_KEY;

const formatViews = (count) => {
  if (!count) return "";
  const n = parseInt(count);
  if (n >= 1000000000)
    return (n / 1000000000).toFixed(1).replace(/\.0$/, "") + "bn";
  if (n >= 1000000) return (n / 1000000).toFixed(1).replace(/\.0$/, "") + "m";
  if (n >= 1000) return (n / 1000).toFixed(1).replace(/\.0$/, "") + "k";
  return n.toLocaleString();
};

const formatLikes = (count) => {
  if (!count) return "";
  const n = parseInt(count);
  if (n >= 1000000) return (n / 1000000).toFixed(0) + "m";
  if (n >= 1000) return (n / 1000).toFixed(0) + "k";
  return count;
};

const timeAgo = (dateStr) => {
  if (!dateStr) return "";
  const seconds = Math.floor((Date.now() - new Date(dateStr)) / 1000);
  const intervals = [
    { label: "year", seconds: 31536000 },
    { label: "month", seconds: 2592000 },
    { label: "week", seconds: 604800 },
    { label: "day", seconds: 86400 },
    { label: "hour", seconds: 3600 },
    { label: "minute", seconds: 60 },
  ];
  for (const interval of intervals) {
    const count = Math.floor(seconds / interval.seconds);
    if (count >= 1)
      return `${count} ${interval.label}${count > 1 ? "s" : ""} ago`;
  }
  return "just now";
};

const parseDuration = (d) => {
  if (!d) return "";
  const match = d.match(/PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/);
  if (!match) return "";
  const h = match[1] ? match[1] : "";
  const m = match[2] ? match[2].padStart(h ? 2 : 1, "0") : h ? "00" : "0";
  const s = match[3] ? match[3].padStart(2, "0") : "00";
  return h ? `${h}:${m}:${s}` : `${m}:${s}`;
};

const formatDate = (dateStr) => {
  if (!dateStr) return "";
  const d = new Date(dateStr);
  return d.toLocaleDateString("en-US", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

const RELATED_FILTERS = [
  "All",
  "From the series",
  "Related",
  "Recently uploaded",
];

const RelatedVideoCard = ({ video, onClick }) => (
  <div
    className='flex gap-2 cursor-pointer group'
    onClick={() => onClick(video)}
  >
    <div className='relative shrink-0 w-[168px] h-[94px] rounded-lg overflow-hidden bg-[#272727]'>
      <img
        src={video.thumbnail}
        alt={video.title}
        className='w-full h-full object-cover'
        loading='lazy'
      />
      {video.duration && (
        <span className='absolute bottom-1 right-1 bg-black/80 text-white text-[11px] font-medium px-1 py-0.5 rounded'>
          {video.duration}
        </span>
      )}
    </div>
    <div className='flex-1 min-w-0'>
      <h4 className='text-sm font-medium text-white line-clamp-2 leading-5 mb-1'>
        {video.title}
      </h4>
      <p className='text-xs text-[#aaa] leading-4'>{video.channel}</p>
      <p className='text-xs text-[#aaa] leading-4'>
        {video.views && `${formatViews(video.views)} views`}
        {video.views && video.publishedAt && " · "}
        {video.publishedAt && timeAgo(video.publishedAt)}
      </p>
    </div>
  </div>
);

const WatchPage = () => {
  const { videoId } = useParams();
  const navigate = useNavigate();
  const [video, setVideo] = useState(null);
  const [channel, setChannel] = useState(null);
  const [relatedVideos, setRelatedVideos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [descExpanded, setDescExpanded] = useState(false);
  const [activeFilter, setActiveFilter] = useState("All");

  const fetchVideoData = useCallback(async () => {
    setLoading(true);
    try {
      const videoRes = await fetch(
        `https://www.googleapis.com/youtube/v3/videos?part=snippet,contentDetails,statistics&id=${videoId}&key=${API_KEY}`,
      );
      if (!videoRes.ok) throw new Error("Failed to fetch video");
      const videoData = await videoRes.json();
      const v = videoData.items[0];

      if (v) {
        const videoInfo = {
          id: v.id,
          title: v.snippet.title,
          channel: v.snippet.channelTitle,
          channelId: v.snippet.channelId,
          thumbnail: v.snippet.thumbnails.high?.url,
          views: v.statistics?.viewCount || "",
          likes: v.statistics?.likeCount || "",
          publishedAt: v.snippet.publishedAt,
          description: v.snippet.description || "",
          tags: v.snippet.tags || [],
          categoryId: v.snippet.categoryId,
        };
        setVideo(videoInfo);

        const history = JSON.parse(
          localStorage.getItem("yt_watch_history") || "[]",
        );
        const exists = history.findIndex((h) => h.id === videoInfo.id);
        if (exists > -1) history.splice(exists, 1);
        history.unshift({
          ...videoInfo,
          duration: parseDuration(v.contentDetails?.duration),
          watchedAt: new Date().toISOString(),
        });
        if (history.length > 100) history.pop();
        localStorage.setItem("yt_watch_history", JSON.stringify(history));

        const chRes = await fetch(
          `https://www.googleapis.com/youtube/v3/channels?part=snippet,statistics&id=${v.snippet.channelId}&key=${API_KEY}`,
        );
        if (chRes.ok) {
          const chData = await chRes.json();
          if (chData.items[0]) {
            setChannel({
              title: chData.items[0].snippet.title,
              thumbnail: chData.items[0].snippet.thumbnails.default.url,
              subscribers: chData.items[0].statistics?.subscriberCount || "",
            });
          }
        }

        const relRes = await fetch(
          `https://www.googleapis.com/youtube/v3/search?part=snippet&relatedToVideoId=${videoId}&type=video&maxResults=15&key=${API_KEY}`,
        );
        if (relRes.ok) {
          const relData = await relRes.json();
          const relIds = relData.items
            .filter((i) => i.id?.videoId)
            .map((i) => i.id.videoId)
            .join(",");

          let detailsMap = {};
          if (relIds) {
            const detRes = await fetch(
              `https://www.googleapis.com/youtube/v3/videos?part=contentDetails,statistics,snippet&id=${relIds}&key=${API_KEY}`,
            );
            if (detRes.ok) {
              const detData = await detRes.json();
              detData.items.forEach((d) => {
                detailsMap[d.id] = d;
              });
            }
          }

          const related = relData.items
            .filter((i) => i.id?.videoId)
            .map((item) => {
              const det = detailsMap[item.id.videoId];
              return {
                id: item.id.videoId,
                title: det?.snippet?.title || item.snippet.title,
                channel:
                  det?.snippet?.channelTitle || item.snippet.channelTitle,
                thumbnail:
                  item.snippet.thumbnails.high?.url ||
                  item.snippet.thumbnails.medium?.url,
                views: det?.statistics?.viewCount || "",
                publishedAt:
                  det?.snippet?.publishedAt || item.snippet.publishedAt,
                duration: parseDuration(det?.contentDetails?.duration),
              };
            });
          setRelatedVideos(related);
        }
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [videoId]);

  useEffect(() => {
    fetchVideoData();
    window.scrollTo(0, 0);
  }, [videoId, fetchVideoData]);

  const handleRelatedClick = (v) => {
    const history = JSON.parse(
      localStorage.getItem("yt_watch_history") || "[]",
    );
    const exists = history.findIndex((h) => h.id === v.id);
    if (exists > -1) history.splice(exists, 1);
    history.unshift({ ...v, watchedAt: new Date().toISOString() });
    if (history.length > 100) history.pop();
    localStorage.setItem("yt_watch_history", JSON.stringify(history));
    navigate(`/watch/${v.id}`);
  };

  if (loading) {
    return (
      <div className='flex gap-6 p-6 bg-[#0f0f0f] min-h-full'>
        <div className='flex-1 max-w-[854px]'>
          <div className='aspect-video bg-[#272727] rounded-xl animate-pulse' />
          <div className='mt-3 h-6 bg-[#272727] rounded w-3/4 animate-pulse' />
          <div className='mt-3 flex items-center gap-3'>
            <div className='w-10 h-10 rounded-full bg-[#272727] animate-pulse' />
            <div className='flex-1'>
              <div className='h-4 bg-[#272727] rounded w-32 mb-1 animate-pulse' />
              <div className='h-3 bg-[#272727] rounded w-24 animate-pulse' />
            </div>
          </div>
        </div>
        <div className='w-[402px] shrink-0'>
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className='flex gap-2 mb-3 animate-pulse'>
              <div className='w-[168px] h-[94px] bg-[#272727] rounded-lg shrink-0' />
              <div className='flex-1'>
                <div className='h-4 bg-[#272727] rounded w-full mb-2' />
                <div className='h-3 bg-[#272727] rounded w-3/4 mb-1' />
                <div className='h-3 bg-[#272727] rounded w-1/2' />
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (!video) {
    return (
      <div className='flex items-center justify-center min-h-full bg-[#0f0f0f]'>
        <p className='text-white text-lg'>Video not found</p>
      </div>
    );
  }

  const formatSubscribers = (count) => {
    if (!count) return "";
    const n = parseInt(count);
    if (n >= 1000000)
      return (n / 1000000).toFixed(1).replace(/\.0$/, "") + "m subscribers";
    if (n >= 1000)
      return (n / 1000).toFixed(1).replace(/\.0$/, "") + "k subscribers";
    return count + " subscribers";
  };

  return (
    <div className='flex gap-6 p-6 bg-[#0f0f0f] min-h-full max-w-[1800px] mx-auto'>
      <div className='flex-1 min-w-0'>
        <div className='aspect-video bg-black rounded-xl overflow-hidden'>
          <iframe
            src={`https://www.youtube.com/embed/${videoId}?autoplay=1`}
            title={video.title}
            className='w-full h-full'
            allow='accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share'
            allowFullScreen
          />
        </div>

        <h1 className='text-xl font-semibold text-white mt-3 leading-7'>
          {video.title}
        </h1>

        <div className='flex items-center justify-between mt-3 flex-wrap gap-3'>
          <div className='flex items-center gap-3'>
            {channel && (
              <>
                <div className='w-10 h-10 rounded-full overflow-hidden shrink-0 bg-[#333]'>
                  <img
                    src={channel.thumbnail}
                    alt={channel.title}
                    className='w-full h-full object-cover'
                  />
                </div>
                <div className='mr-2'>
                  <p className='text-sm font-medium text-white flex items-center gap-1'>
                    {channel.title}
                    <svg
                      viewBox='0 0 24 24'
                      className='w-3.5 h-3.5 fill-[#aaa]'
                    >
                      <path d='M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10 10-4.5 10-10S17.5 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z' />
                    </svg>
                  </p>
                  <p className='text-xs text-[#aaa]'>
                    {channel.subscribers &&
                      formatSubscribers(channel.subscribers)}
                  </p>
                </div>
              </>
            )}
            <button className='px-4 py-2 bg-white text-black font-medium text-sm rounded-full hover:bg-gray-200 transition-colors cursor-pointer border-none'>
              Subscribe
            </button>
          </div>

          <div className='flex items-center gap-2'>
            <div className='flex items-center bg-[#272727] rounded-full overflow-hidden'>
              <button className='flex items-center gap-1.5 px-4 py-2 hover:bg-[#3f3f3f] transition-colors cursor-pointer bg-transparent border-none text-white'>
                <BiLike className='text-xl' />
                <span className='text-sm font-medium'>
                  {video.likes ? formatLikes(video.likes) : ""}
                </span>
              </button>
              <div className='w-px h-6 bg-[#505050]' />
              <button className='px-3 py-2 hover:bg-[#3f3f3f] transition-colors cursor-pointer bg-transparent border-none text-white'>
                <BiDislike className='text-xl' />
              </button>
            </div>
            <button className='flex items-center gap-1.5 px-4 py-2 bg-[#272727] text-white rounded-full hover:bg-[#3f3f3f] transition-colors cursor-pointer border-none'>
              <RiShareForwardLine className='text-xl' />
              <span className='text-sm font-medium'>Share</span>
            </button>
            <button className='flex items-center gap-1.5 px-4 py-2 bg-[#272727] text-white rounded-full hover:bg-[#3f3f3f] transition-colors cursor-pointer border-none'>
              <BsDownload className='text-lg' />
              <span className='text-sm font-medium'>Download</span>
            </button>
            <button className='flex items-center gap-1.5 px-4 py-2 bg-[#272727] text-white rounded-full hover:bg-[#3f3f3f] transition-colors cursor-pointer border-none'>
              <TbScissors className='text-xl' />
              <span className='text-sm font-medium'>Clip</span>
            </button>
            <button className='flex items-center gap-1.5 px-4 py-2 bg-[#272727] text-white rounded-full hover:bg-[#3f3f3f] transition-colors cursor-pointer border-none'>
              <MdOutlinePlaylistAdd className='text-xl' />
              <span className='text-sm font-medium'>Save</span>
            </button>
            <button className='p-2 bg-[#272727] text-white rounded-full hover:bg-[#3f3f3f] transition-colors cursor-pointer border-none'>
              <PiDotsThreeBold className='text-xl' />
            </button>
          </div>
        </div>

        <div
          className={`mt-3 bg-[#272727] rounded-xl p-3 cursor-pointer hover:bg-[#3a3a3a] transition-colors ${
            descExpanded ? "" : ""
          }`}
          onClick={() => setDescExpanded((p) => !p)}
        >
          <div className='flex items-center gap-2 text-sm font-medium text-white mb-1'>
            <span>{video.views && `${formatViews(video.views)} views`}</span>
            <span>{video.publishedAt && formatDate(video.publishedAt)}</span>
          </div>
          <div
            className={`text-sm text-[#f1f1f1] whitespace-pre-wrap leading-5 ${
              descExpanded ? "" : "line-clamp-3"
            }`}
          >
            {video.description}
          </div>
          <p className='text-sm font-medium text-white mt-2'>
            {descExpanded ? "Show less" : "...more"}
          </p>
        </div>

        <div className='mt-6 mb-4'>
          <h3 className='text-xl font-semibold text-white mb-6'>Comments</h3>
          <div className='flex gap-3 items-start'>
            <div className='w-10 h-10 rounded-full bg-purple-600 flex items-center justify-center text-white text-sm font-medium shrink-0'>
              G
            </div>
            <div className='flex-1'>
              <input
                type='text'
                placeholder='Add a comment...'
                className='w-full bg-transparent text-white text-sm py-2 border-b border-[#303030] outline-none focus:border-white transition-colors placeholder-[#717171]'
              />
            </div>
          </div>

          <div className='mt-8 space-y-6'>
            {[1, 2, 3].map((i) => (
              <div key={i} className='flex gap-3'>
                <div className='w-10 h-10 rounded-full bg-[#333] shrink-0 flex items-center justify-center text-white text-sm'>
                  {String.fromCharCode(64 + i)}
                </div>
                <div>
                  <div className='flex items-center gap-2'>
                    <span className='text-[13px] font-medium text-white'>
                      @user{i}
                    </span>
                    <span className='text-xs text-[#aaa]'>
                      {i} day{i > 1 ? "s" : ""} ago
                    </span>
                  </div>
                  <p className='text-sm text-[#f1f1f1] mt-1 leading-5'>
                    {i === 1 &&
                      "Great video! Really enjoyed watching this content."}
                    {i === 2 && "This is amazing, thanks for sharing! 🔥"}
                    {i === 3 &&
                      "Keep up the great work, looking forward to more content like this!"}
                  </p>
                  <div className='flex items-center gap-4 mt-2'>
                    <button className='flex items-center gap-1 text-[#aaa] hover:text-white transition-colors bg-transparent border-none cursor-pointer'>
                      <BiLike className='text-base' />
                      <span className='text-xs'>{i * 12}</span>
                    </button>
                    <button className='text-[#aaa] hover:text-white transition-colors bg-transparent border-none cursor-pointer'>
                      <BiDislike className='text-base' />
                    </button>
                    <button className='text-xs text-[#aaa] hover:text-white transition-colors bg-transparent border-none cursor-pointer font-medium'>
                      Reply
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className='w-[402px] shrink-0 hidden lg:block'>
        <div
          className='flex gap-2 mb-4 overflow-x-auto'
          style={{ scrollbarWidth: "none" }}
        >
          {RELATED_FILTERS.map((filter) => (
            <button
              key={filter}
              onClick={() => setActiveFilter(filter)}
              className={`px-3 py-1.5 rounded-lg text-sm font-medium whitespace-nowrap transition-colors cursor-pointer border-none ${
                activeFilter === filter
                  ? "bg-white text-black"
                  : "bg-[#272727] text-white hover:bg-[#3f3f3f]"
              }`}
            >
              {filter}
            </button>
          ))}
        </div>

        <div className='flex flex-col gap-3'>
          {relatedVideos.length === 0 && !loading
            ? Array.from({ length: 8 }).map((_, i) => (
                <div key={i} className='flex gap-2 animate-pulse'>
                  <div className='w-[168px] h-[94px] bg-[#272727] rounded-lg shrink-0' />
                  <div className='flex-1'>
                    <div className='h-4 bg-[#272727] rounded w-full mb-2' />
                    <div className='h-3 bg-[#272727] rounded w-3/4 mb-1' />
                    <div className='h-3 bg-[#272727] rounded w-1/2' />
                  </div>
                </div>
              ))
            : relatedVideos.map((v, i) => (
                <RelatedVideoCard
                  key={`${v.id}-${i}`}
                  video={v}
                  onClick={handleRelatedClick}
                />
              ))}
        </div>
      </div>
    </div>
  );
};

export default WatchPage;
