import React, { useEffect, useState } from "react";
import SkeletonLoader from "./SkeletonLoader";

const Youtube = () => {
  const [videos, setVideos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedVideo, setSelectedVideo] = useState(null);

  useEffect(() => {
    async function fetchVideos() {
      try {
        setError(null);
        const response = await fetch(
          `https://www.googleapis.com/youtube/v3/videos?part=snippet&chart=mostPopular&regionCode=US&maxResults=12&key=${import.meta.env.VITE_RAPID_API_KEY}`,
        );
        if (!response.ok) throw new Error("Failed to fetch videos");
        const data = await response.json();
        const formattedVideos = data.items.map((video) => ({
          id: typeof video.id === "object" ? video.id.videoId : video.id,
          title: video.snippet.title,
          channel: video.snippet.channelTitle,
          thumbnail: video.snippet.thumbnails.high.url,
        }));
        setVideos(formattedVideos);
      } catch (error) {
        setError(error.message || "API Error");
      } finally {
        setLoading(false);
      }
    }
    fetchVideos();
  }, []);

  if (loading) {
    return <SkeletonLoader count={12} />;
  }

  if (error) {
    return (
      <div className='text-center mt-8 text-red-600 font-semibold'>
        Error: {error}
      </div>
    );
  }

  return (
    <div className='p-8'>
      <h2 className='text-3xl font-bold text-center mb-8'>
        Trending YouTube Videos
      </h2>
      {selectedVideo && (
        <div className='mb-8 flex flex-col items-center'>
          <div className='w-full max-w-2xl aspect-video mb-2'>
            <iframe
              width='100%'
              height='400'
              src={`https://www.youtube.com/embed/${selectedVideo.id}`}
              title={selectedVideo.title}
              allow='accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share'
              allowFullScreen
            ></iframe>
          </div>
          <button
            className='mb-4 px-4 py-2 bg-gray-200 rounded hover:bg-gray-300 transition-colors text-sm font-medium'
            onClick={() => setSelectedVideo(null)}
          >
            Close Player
          </button>
        </div>
      )}
      <div className='grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-8'>
        {videos.map((video) => (
          <div
            key={video.id}
            className='bg-white rounded-xl shadow-md overflow-hidden flex flex-col border border-gray-200 hover:shadow-lg transition-shadow duration-200 cursor-pointer'
            onClick={() => setSelectedVideo(video)}
          >
            <img
              src={video.thumbnail}
              alt={video.title}
              className='w-full h-44 object-cover'
            />
            <div className='p-4 flex-1 flex flex-col'>
              <h3 className='text-base font-semibold mb-2 line-clamp-2'>
                {video.title}
              </h3>
              <p className='text-gray-500 text-sm mt-auto'>
                Channel: {video.channel}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Youtube;
