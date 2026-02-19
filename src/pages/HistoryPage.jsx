import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { RiDeleteBinLine } from "react-icons/ri";
import { MdOutlinePauseCircleOutline, MdOutlineSettings } from "react-icons/md";
import { IoSearchOutline } from "react-icons/io5";
import { PiDotsThreeVerticalBold } from "react-icons/pi";

const HISTORY_FILTERS = ["All", "Videos", "Shorts", "Podcasts", "Music"];

const formatViews = (count) => {
  if (!count) return "";
  const n = parseInt(count);
  if (n >= 1000000000)
    return (n / 1000000000).toFixed(1).replace(/\.0$/, "") + "bn";
  if (n >= 1000000) return (n / 1000000).toFixed(1).replace(/\.0$/, "") + "m";
  if (n >= 1000) return (n / 1000).toFixed(1).replace(/\.0$/, "") + "k";
  return count;
};

const getDateLabel = (dateStr) => {
  if (!dateStr) return "Older";
  const now = new Date();
  const d = new Date(dateStr);
  const diffMs = now - d;
  const diffDays = Math.floor(diffMs / 86400000);
  if (diffDays === 0) return "Today";
  if (diffDays === 1) return "Yesterday";
  if (diffDays < 7) return `${diffDays} days ago`;
  if (diffDays < 30)
    return `${Math.floor(diffDays / 7)} week${Math.floor(diffDays / 7) > 1 ? "s" : ""} ago`;
  return "Older";
};

const HistoryVideoCard = ({ video, onRemove }) => {
  const navigate = useNavigate();

  const handleClick = () => {
    navigate(`/watch/${video.id}`);
  };

  return (
    <div
      className='flex gap-4 cursor-pointer group relative'
      onClick={handleClick}
    >
      <div className='relative shrink-0 w-[246px] h-[138px] rounded-xl overflow-hidden bg-[#272727]'>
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
      <div className='flex-1 min-w-0 py-0.5'>
        <div className='flex items-start justify-between'>
          <h3 className='text-base font-medium text-white line-clamp-2 leading-5 mb-1 flex-1 pr-6'>
            {video.title}
          </h3>
          <button
            onClick={(e) => {
              e.stopPropagation();
            }}
            className='p-1.5 rounded-full hover:bg-[#272727] transition-colors cursor-pointer bg-transparent border-none text-white shrink-0'
          >
            <PiDotsThreeVerticalBold className='text-lg' />
          </button>
        </div>
        <p className='text-[13px] text-[#aaa] leading-4 mb-1'>
          {video.channel}
          {video.views && ` · ${formatViews(video.views)} views`}
        </p>
        <p className='text-xs text-[#aaa] line-clamp-2 leading-4 mt-2'>
          {video.description}
        </p>
      </div>
    </div>
  );
};

const HistoryPage = () => {
  const [history, setHistory] = useState([]);
  const [activeFilter, setActiveFilter] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    const stored = JSON.parse(localStorage.getItem("yt_watch_history") || "[]");
    setHistory(stored);
  }, []);

  const clearHistory = () => {
    localStorage.removeItem("yt_watch_history");
    setHistory([]);
  };

  const removeFromHistory = (videoId) => {
    const updated = history.filter((v) => v.id !== videoId);
    localStorage.setItem("yt_watch_history", JSON.stringify(updated));
    setHistory(updated);
  };

  const filteredHistory = searchQuery
    ? history.filter(
        (v) =>
          v.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
          v.channel?.toLowerCase().includes(searchQuery.toLowerCase()),
      )
    : history;

  const groupedHistory = {};
  filteredHistory.forEach((video) => {
    const label = getDateLabel(video.watchedAt);
    if (!groupedHistory[label]) groupedHistory[label] = [];
    groupedHistory[label].push(video);
  });

  return (
    <div className='bg-[#0f0f0f] min-h-full'>
      <div className='max-w-[1096px] mx-auto px-6 py-6 flex gap-8'>
        <div className='flex-1 min-w-0'>
          <h1 className='text-4xl font-bold text-white mb-4'>Watch history</h1>

          <div className='flex gap-3 mb-6'>
            {HISTORY_FILTERS.map((f) => (
              <button
                key={f}
                onClick={() => setActiveFilter(f)}
                className={`px-3 py-1.5 rounded-lg text-sm font-medium whitespace-nowrap transition-colors cursor-pointer border-none ${
                  activeFilter === f
                    ? "bg-white text-black"
                    : "bg-[#272727] text-white hover:bg-[#3f3f3f]"
                }`}
              >
                {f}
              </button>
            ))}
          </div>

          {filteredHistory.length === 0 ? (
            <div className='text-center py-16'>
              <p className='text-white text-lg'>
                {searchQuery
                  ? "No matching videos found"
                  : "Your watch history is empty"}
              </p>
              <p className='text-[#aaa] text-sm mt-2'>
                {searchQuery
                  ? "Try different keywords"
                  : "Videos you watch will appear here"}
              </p>
            </div>
          ) : (
            Object.entries(groupedHistory).map(([label, videos]) => (
              <div key={label} className='mb-6'>
                <h2 className='text-lg font-medium text-white mb-3'>{label}</h2>
                <div className='flex flex-col gap-4'>
                  {videos.map((video, i) => (
                    <HistoryVideoCard
                      key={`${video.id}-${i}`}
                      video={video}
                      onRemove={removeFromHistory}
                    />
                  ))}
                </div>
              </div>
            ))
          )}
        </div>

        <div className='w-[300px] shrink-0 hidden lg:block'>
          <div className='relative mb-6'>
            <IoSearchOutline className='absolute left-0 top-1/2 -translate-y-1/2 text-white text-xl' />
            <input
              type='text'
              placeholder='Search watch history'
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className='w-full bg-transparent text-white text-sm py-2 pl-8 border-b border-[#303030] outline-none focus:border-white transition-colors placeholder-[#717171]'
            />
          </div>

          <div className='flex flex-col gap-1'>
            <button
              onClick={clearHistory}
              className='flex items-center gap-4 px-2 py-3 w-full text-sm text-white hover:bg-[#272727] rounded-lg transition-colors cursor-pointer bg-transparent border-none'
            >
              <RiDeleteBinLine className='text-xl shrink-0' />
              <span>Clear all watch history</span>
            </button>
            <button className='flex items-center gap-4 px-2 py-3 w-full text-sm text-white hover:bg-[#272727] rounded-lg transition-colors cursor-pointer bg-transparent border-none'>
              <MdOutlinePauseCircleOutline className='text-xl shrink-0' />
              <span>Pause watch history</span>
            </button>
            <button className='flex items-center gap-4 px-2 py-3 w-full text-sm text-white hover:bg-[#272727] rounded-lg transition-colors cursor-pointer bg-transparent border-none'>
              <MdOutlineSettings className='text-xl shrink-0' />
              <span>Manage all history</span>
            </button>
          </div>

          <div className='mt-4 pt-4 border-t border-[#333]'>
            <button className='text-sm text-white hover:text-[#aaa] transition-colors cursor-pointer bg-transparent border-none mb-2 block'>
              Comments
            </button>
            <button className='text-sm text-white hover:text-[#aaa] transition-colors cursor-pointer bg-transparent border-none mb-2 block'>
              Posts
            </button>
            <button className='text-sm text-white hover:text-[#aaa] transition-colors cursor-pointer bg-transparent border-none mb-2 block'>
              Live chat
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default HistoryPage;
