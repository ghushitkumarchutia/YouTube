import { useState, useEffect, useRef, useCallback } from "react";
import { useNavigate, Link } from "react-router-dom";

const API_KEY = import.meta.env.VITE_RAPID_API_KEY;

const CATEGORIES = [
  { id: "0", label: "All" },
  { id: "10", label: "Music" },
  { id: "20", label: "Gaming" },
  { id: "24", label: "Entertainment" },
  { id: "28", label: "Science & Technology" },
  { id: "17", label: "Sports" },
  { id: "25", label: "News & Politics" },
  { id: "22", label: "People & Blogs" },
  { id: "1", label: "Film & Animation" },
  { id: "27", label: "Education" },
  { id: "26", label: "Howto & Style" },
  { id: "23", label: "Comedy" },
  { id: "15", label: "Pets & Animals" },
  { id: "2", label: "Autos & Vehicles" },
];

const formatViews = (count) => {
  if (!count) return "";
  const n = parseInt(count);
  if (n >= 1000000000)
    return (n / 1000000000).toFixed(1).replace(/\.0$/, "") + "bn";
  if (n >= 1000000) return (n / 1000000).toFixed(1).replace(/\.0$/, "") + "m";
  if (n >= 1000) return (n / 1000).toFixed(1).replace(/\.0$/, "") + "k";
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

const VideoCard = ({ video }) => {
  const navigate = useNavigate();

  const handleClick = () => {
    const history = JSON.parse(
      localStorage.getItem("yt_watch_history") || "[]",
    );
    const exists = history.findIndex((v) => v.id === video.id);
    if (exists > -1) history.splice(exists, 1);
    history.unshift({ ...video, watchedAt: new Date().toISOString() });
    if (history.length > 100) history.pop();
    localStorage.setItem("yt_watch_history", JSON.stringify(history));
    navigate(`/watch/${video.id}`);
  };

  return (
    <div className='cursor-pointer group' onClick={handleClick}>
      <div className='relative rounded-xl overflow-hidden aspect-video bg-[#272727]'>
        <img
          src={video.thumbnail}
          alt={video.title}
          className='w-full h-full object-cover group-hover:rounded-none transition-all duration-200'
          loading='lazy'
        />
        {video.duration && (
          <span className='absolute bottom-1.5 right-1.5 bg-black/80 text-white text-xs font-medium px-1 py-0.5 rounded'>
            {video.duration}
          </span>
        )}
      </div>
      <div className='flex gap-3 mt-3'>
        <div className='w-9 h-9 rounded-full bg-[#333] shrink-0 flex items-center justify-center text-white text-sm font-medium overflow-hidden'>
          {video.channelThumbnail ? (
            <img
              src={video.channelThumbnail}
              alt={video.channel}
              className='w-full h-full object-cover rounded-full'
            />
          ) : (
            video.channel?.charAt(0) || "?"
          )}
        </div>
        <div className='flex-1 min-w-0'>
          <h3 className='text-sm font-medium text-white line-clamp-2 leading-5 mb-1'>
            {video.title}
          </h3>
          <p className='text-[13px] text-[#aaa] hover:text-white transition-colors leading-4'>
            {video.channel}
          </p>
          <p className='text-[13px] text-[#aaa] leading-4'>
            {video.views && `${formatViews(video.views)} views`}
            {video.views && video.publishedAt && " · "}
            {video.publishedAt && timeAgo(video.publishedAt)}
          </p>
        </div>
      </div>
    </div>
  );
};

const SkeletonCard = () => (
  <div className='animate-pulse'>
    <div className='aspect-video bg-[#272727] rounded-xl' />
    <div className='flex gap-3 mt-3'>
      <div className='w-9 h-9 rounded-full bg-[#272727] shrink-0' />
      <div className='flex-1'>
        <div className='h-4 bg-[#272727] rounded w-full mb-2' />
        <div className='h-3 bg-[#272727] rounded w-3/4 mb-1' />
        <div className='h-3 bg-[#272727] rounded w-1/2' />
      </div>
    </div>
  </div>
);

const parseDuration = (d) => {
  if (!d) return "";
  const match = d.match(/PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/);
  if (!match) return "";
  const h = match[1] ? match[1] : "";
  const m = match[2] ? match[2].padStart(h ? 2 : 1, "0") : h ? "00" : "0";
  const s = match[3] ? match[3].padStart(2, "0") : "00";
  return h ? `${h}:${m}:${s}` : `${m}:${s}`;
};

const HomePage = () => {
  const [videos, setVideos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [activeCategory, setActiveCategory] = useState("0");
  const [nextPageToken, setNextPageToken] = useState("");
  const [error, setError] = useState(null);
  const observerRef = useRef(null);
  const categoryScrollRef = useRef(null);

  const fetchVideos = useCallback(async (categoryId, pageToken = "") => {
    try {
      if (!pageToken) {
        setLoading(true);
        setError(null);
      } else {
        setLoadingMore(true);
      }

      let url;
      if (categoryId === "0") {
        url = `https://www.googleapis.com/youtube/v3/videos?part=snippet,contentDetails,statistics&chart=mostPopular&regionCode=IN&maxResults=16&key=${API_KEY}${pageToken ? `&pageToken=${pageToken}` : ""}`;
      } else {
        url = `https://www.googleapis.com/youtube/v3/videos?part=snippet,contentDetails,statistics&chart=mostPopular&regionCode=IN&videoCategoryId=${categoryId}&maxResults=16&key=${API_KEY}${pageToken ? `&pageToken=${pageToken}` : ""}`;
      }

      const response = await fetch(url);
      if (!response.ok) throw new Error("Failed to fetch");
      const data = await response.json();

      const channelIds = [
        ...new Set(data.items.map((v) => v.snippet.channelId)),
      ].join(",");

      let channelData = {};
      if (channelIds) {
        const chRes = await fetch(
          `https://www.googleapis.com/youtube/v3/channels?part=snippet&id=${channelIds}&key=${API_KEY}`,
        );
        if (chRes.ok) {
          const chJson = await chRes.json();
          chJson.items.forEach((ch) => {
            channelData[ch.id] = ch.snippet.thumbnails.default.url;
          });
        }
      }

      const formatted = data.items.map((video) => ({
        id: typeof video.id === "object" ? video.id.videoId : video.id,
        title: video.snippet.title,
        channel: video.snippet.channelTitle,
        channelId: video.snippet.channelId,
        channelThumbnail: channelData[video.snippet.channelId] || "",
        thumbnail:
          video.snippet.thumbnails.high?.url ||
          video.snippet.thumbnails.medium?.url,
        views: video.statistics?.viewCount || "",
        publishedAt: video.snippet.publishedAt,
        duration: parseDuration(video.contentDetails?.duration),
        description: video.snippet.description || "",
      }));

      if (pageToken) {
        setVideos((prev) => [...prev, ...formatted]);
      } else {
        setVideos(formatted);
      }
      setNextPageToken(data.nextPageToken || "");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  }, []);

  useEffect(() => {
    fetchVideos(activeCategory);
  }, [activeCategory, fetchVideos]);

  useEffect(() => {
    if (!nextPageToken || loading || loadingMore) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && nextPageToken && !loadingMore) {
          fetchVideos(activeCategory, nextPageToken);
        }
      },
      { threshold: 0.1 },
    );
    if (observerRef.current) observer.observe(observerRef.current);
    return () => observer.disconnect();
  }, [nextPageToken, loading, loadingMore, activeCategory, fetchVideos]);

  const handleCategoryClick = (id) => {
    setActiveCategory(id);
    setNextPageToken("");
    setVideos([]);
  };

  return (
    <div className='bg-[#0f0f0f] min-h-full'>
      <div className='sticky top-0 z-10 bg-[#0f0f0f] px-6 py-3'>
        <div
          ref={categoryScrollRef}
          className='flex gap-3 overflow-x-auto scrollbar-hide'
          style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
        >
          {CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              onClick={() => handleCategoryClick(cat.id)}
              className={`px-3 py-1.5 rounded-lg text-sm font-medium whitespace-nowrap transition-colors cursor-pointer border-none ${
                activeCategory === cat.id
                  ? "bg-white text-black"
                  : "bg-[#272727] text-white hover:bg-[#3f3f3f]"
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>
      </div>

      {error && (
        <div className='text-center py-8 text-red-500'>
          <p className='text-lg font-medium'>Something went wrong</p>
          <p className='text-sm mt-1 text-[#aaa]'>{error}</p>
          <button
            onClick={() => fetchVideos(activeCategory)}
            className='mt-4 px-4 py-2 bg-[#272727] text-white rounded-full hover:bg-[#3f3f3f] transition-colors cursor-pointer border-none'
          >
            Retry
          </button>
        </div>
      )}

      <div className='px-6 pb-8'>
        <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-x-4 gap-y-8 mt-4'>
          {loading
            ? Array.from({ length: 16 }).map((_, i) => <SkeletonCard key={i} />)
            : videos.map((video, index) => (
                <VideoCard key={`${video.id}-${index}`} video={video} />
              ))}
        </div>

        {loadingMore && (
          <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-x-4 gap-y-8 mt-4'>
            {Array.from({ length: 4 }).map((_, i) => (
              <SkeletonCard key={`more-${i}`} />
            ))}
          </div>
        )}

        <div ref={observerRef} className='h-10' />
      </div>
    </div>
  );
};

export default HomePage;
