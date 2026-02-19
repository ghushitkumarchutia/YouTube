import { useState, useEffect, useCallback, useRef } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";

const API_KEY = import.meta.env.VITE_RAPID_API_KEY;

const FILTERS = [
  "All",
  "Shorts",
  "Videos",
  "Unwatched",
  "Watched",
  "Recently uploaded",
  "Live",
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

const parseDuration = (d) => {
  if (!d) return "";
  const match = d.match(/PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/);
  if (!match) return "";
  const h = match[1] ? match[1] : "";
  const m = match[2] ? match[2].padStart(h ? 2 : 1, "0") : h ? "00" : "0";
  const s = match[3] ? match[3].padStart(2, "0") : "00";
  return h ? `${h}:${m}:${s}` : `${m}:${s}`;
};

const SearchResultCard = ({ video }) => {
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
    <div className='flex gap-4 cursor-pointer group' onClick={handleClick}>
      <div className='relative shrink-0 w-[360px] aspect-video rounded-xl overflow-hidden bg-[#272727]'>
        <img
          src={video.thumbnail}
          alt={video.title}
          className='w-full h-full object-cover'
          loading='lazy'
        />
        {video.duration && (
          <span className='absolute bottom-1.5 right-1.5 bg-black/80 text-white text-xs font-medium px-1 py-0.5 rounded'>
            {video.duration}
          </span>
        )}
      </div>
      <div className='flex-1 min-w-0 py-1'>
        <h3 className='text-lg font-normal text-white line-clamp-2 leading-6 mb-1'>
          {video.title}
        </h3>
        <p className='text-[13px] text-[#aaa] leading-4 mb-2'>
          {video.views && `${formatViews(video.views)} views`}
          {video.views && video.publishedAt && " · "}
          {video.publishedAt && timeAgo(video.publishedAt)}
        </p>
        <div className='flex items-center gap-2 mb-3'>
          <div className='w-6 h-6 rounded-full bg-[#333] shrink-0 flex items-center justify-center text-white text-[10px] font-medium overflow-hidden'>
            {video.channelThumbnail ? (
              <img
                src={video.channelThumbnail}
                alt=''
                className='w-full h-full object-cover rounded-full'
              />
            ) : (
              video.channel?.charAt(0) || "?"
            )}
          </div>
          <span className='text-[13px] text-[#aaa] hover:text-white transition-colors'>
            {video.channel}
          </span>
        </div>
        <p className='text-xs text-[#aaa] line-clamp-2 leading-4'>
          {video.description}
        </p>
      </div>
    </div>
  );
};

const SearchSkeleton = () => (
  <div className='flex gap-4 animate-pulse'>
    <div className='w-[360px] aspect-video bg-[#272727] rounded-xl shrink-0' />
    <div className='flex-1 py-1'>
      <div className='h-5 bg-[#272727] rounded w-4/5 mb-3' />
      <div className='h-3 bg-[#272727] rounded w-48 mb-3' />
      <div className='flex items-center gap-2 mb-3'>
        <div className='w-6 h-6 rounded-full bg-[#272727]' />
        <div className='h-3 bg-[#272727] rounded w-32' />
      </div>
      <div className='h-3 bg-[#272727] rounded w-full mb-1' />
      <div className='h-3 bg-[#272727] rounded w-3/4' />
    </div>
  </div>
);

const SearchPage = () => {
  const [searchParams] = useSearchParams();
  const query = searchParams.get("q") || "";
  const [videos, setVideos] = useState([]);
  const [loading, setLoading] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [activeFilter, setActiveFilter] = useState("All");
  const [nextPageToken, setNextPageToken] = useState("");
  const observerRef = useRef(null);

  const fetchResults = useCallback(
    async (pageToken = "") => {
      if (!query) return;
      try {
        if (!pageToken) {
          setLoading(true);
          setVideos([]);
        } else {
          setLoadingMore(true);
        }

        const searchRes = await fetch(
          `https://www.googleapis.com/youtube/v3/search?part=snippet&q=${encodeURIComponent(query)}&type=video&maxResults=12&key=${API_KEY}${pageToken ? `&pageToken=${pageToken}` : ""}`,
        );
        if (!searchRes.ok) throw new Error("Search failed");
        const searchData = await searchRes.json();

        const videoIds = searchData.items.map((v) => v.id.videoId).join(",");
        let detailsMap = {};
        if (videoIds) {
          const detRes = await fetch(
            `https://www.googleapis.com/youtube/v3/videos?part=contentDetails,statistics&id=${videoIds}&key=${API_KEY}`,
          );
          if (detRes.ok) {
            const detData = await detRes.json();
            detData.items.forEach((v) => {
              detailsMap[v.id] = v;
            });
          }
        }

        const channelIds = [
          ...new Set(searchData.items.map((v) => v.snippet.channelId)),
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

        const formatted = searchData.items.map((item) => {
          const vId = item.id.videoId;
          const details = detailsMap[vId] || {};
          return {
            id: vId,
            title: item.snippet.title,
            channel: item.snippet.channelTitle,
            channelId: item.snippet.channelId,
            channelThumbnail: channelData[item.snippet.channelId] || "",
            thumbnail:
              item.snippet.thumbnails.high?.url ||
              item.snippet.thumbnails.medium?.url,
            views: details.statistics?.viewCount || "",
            publishedAt: item.snippet.publishedAt,
            duration: parseDuration(details.contentDetails?.duration),
            description: item.snippet.description || "",
          };
        });

        if (pageToken) {
          setVideos((prev) => [...prev, ...formatted]);
        } else {
          setVideos(formatted);
        }
        setNextPageToken(searchData.nextPageToken || "");
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
        setLoadingMore(false);
      }
    },
    [query],
  );

  useEffect(() => {
    setActiveFilter("All");
    fetchResults();
  }, [query, fetchResults]);

  useEffect(() => {
    if (!nextPageToken || loading || loadingMore) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && nextPageToken && !loadingMore) {
          fetchResults(nextPageToken);
        }
      },
      { threshold: 0.1 },
    );
    if (observerRef.current) observer.observe(observerRef.current);
    return () => observer.disconnect();
  }, [nextPageToken, loading, loadingMore, fetchResults]);

  return (
    <div className='bg-[#0f0f0f] min-h-full'>
      <div className='sticky top-0 z-10 bg-[#0f0f0f] px-6 py-3 flex items-center justify-between'>
        <div
          className='flex gap-3 overflow-x-auto'
          style={{ scrollbarWidth: "none" }}
        >
          {FILTERS.map((filter) => (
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
      </div>

      <div className='max-w-[1096px] mx-auto px-6 pb-8'>
        <div className='flex flex-col gap-4 mt-2'>
          {loading ? (
            Array.from({ length: 8 }).map((_, i) => <SearchSkeleton key={i} />)
          ) : videos.length === 0 && !loading ? (
            <div className='text-center py-16'>
              <p className='text-white text-lg'>
                No results found for "{query}"
              </p>
              <p className='text-[#aaa] text-sm mt-2'>Try different keywords</p>
            </div>
          ) : (
            videos.map((video, i) => (
              <SearchResultCard key={`${video.id}-${i}`} video={video} />
            ))
          )}
        </div>

        {loadingMore && (
          <div className='flex flex-col gap-4 mt-4'>
            {Array.from({ length: 3 }).map((_, i) => (
              <SearchSkeleton key={`more-${i}`} />
            ))}
          </div>
        )}

        <div ref={observerRef} className='h-10' />
      </div>
    </div>
  );
};

export default SearchPage;
