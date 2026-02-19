import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { RxHamburgerMenu } from "react-icons/rx";
import {
  IoSearchOutline,
  IoMicOutline,
  IoNotificationsOutline,
} from "react-icons/io5";
import { GoPlus } from "react-icons/go";
import { RxCross2 } from "react-icons/rx";

const Header = ({ onMenuClick }) => {
  const [searchQuery, setSearchQuery] = useState("");
  const [searchFocused, setSearchFocused] = useState(false);
  const navigate = useNavigate();

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
    }
  };

  const clearSearch = () => {
    setSearchQuery("");
  };

  return (
    <header className='flex items-center justify-between px-4 h-14 bg-[#0f0f0f] sticky top-0 z-50 shrink-0'>
      <div className='flex items-center gap-4 min-w-[200px]'>
        <button
          onClick={onMenuClick}
          className='p-2 rounded-full hover:bg-[#272727] transition-colors cursor-pointer bg-transparent'
        >
          <RxHamburgerMenu className='text-white text-xl' />
        </button>
        <Link to='/' className='flex items-center gap-0.5 cursor-pointer'>
          <div className='relative'>
            <svg
              viewBox='0 0 90 20'
              className='h-5'
              preserveAspectRatio='xMidYMid meet'
            >
              <g>
                <path
                  d='M27.9727 3.12324C27.6435 1.89323 26.6768 0.926623 25.4468 0.597366C23.2197 2.24288e-07 14.285 0 14.285 0C14.285 0 5.35042 2.24288e-07 3.12323 0.597366C1.89323 0.926623 0.926623 1.89323 0.597366 3.12324C2.24288e-07 5.35042 0 10 0 10C0 10 2.24288e-07 14.6496 0.597366 16.8768C0.926623 18.1068 1.89323 19.0734 3.12323 19.4026C5.35042 20 14.285 20 14.285 20C14.285 20 23.2197 20 25.4468 19.4026C26.6768 19.0734 27.6435 18.1068 27.9727 16.8768C28.5701 14.6496 28.5701 10 28.5701 10C28.5701 10 28.5677 5.35042 27.9727 3.12324Z'
                  fill='#FF0000'
                />
                <path
                  d='M11.4253 14.2854L18.8477 10.0004L11.4253 5.71533V14.2854Z'
                  fill='white'
                />
              </g>
              <g>
                <text
                  x='32'
                  y='15.5'
                  fill='white'
                  fontSize='14'
                  fontWeight='bold'
                  fontFamily='Roboto, Arial, sans-serif'
                >
                  YouTube
                </text>
              </g>
            </svg>
          </div>
          <span className='text-[#aaa] text-[10px] font-normal relative -top-1.5 ml-0.5'>
            IN
          </span>
        </Link>
      </div>

      <div className='flex items-center justify-center flex-1 max-w-[732px] mx-auto'>
        <form onSubmit={handleSearch} className='flex flex-1'>
          <div
            className={`flex flex-1 items-center border rounded-l-full px-4 py-1.5 transition-colors ${
              searchFocused
                ? "border-[#1c62b9] bg-[#121212]"
                : "border-[#303030] bg-[#121212]"
            }`}
          >
            {searchFocused && (
              <IoSearchOutline className='text-white text-xl mr-3 shrink-0' />
            )}
            <input
              type='text'
              placeholder='Search'
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onFocus={() => setSearchFocused(true)}
              onBlur={() => setSearchFocused(false)}
              className='bg-transparent outline-none text-white text-base flex-1 placeholder-[#888]'
            />
            {searchQuery && (
              <button
                type='button'
                onClick={clearSearch}
                className='p-1 hover:bg-[#272727] rounded-full bg-transparent transition-colors cursor-pointer'
              >
                <RxCross2 className='text-white text-lg' />
              </button>
            )}
          </div>
          <button
            type='submit'
            className='px-5 py-2 bg-[#222222] border border-[#303030] border-l-0 rounded-r-full hover:bg-[#333] transition-colors cursor-pointer'
          >
            <IoSearchOutline className='text-white text-xl' />
          </button>
        </form>
        <button className='ml-3 p-2.5 bg-[#181818] rounded-full hover:bg-[#272727] transition-colors cursor-pointer'>
          <IoMicOutline className='text-white text-xl' />
        </button>
      </div>

      <div className='flex items-center gap-1 min-w-[200px] justify-end'>
        <button className='flex items-center gap-1.5 px-3 py-1.5 bg-[#272727] rounded-full hover:bg-[#3f3f3f] transition-colors cursor-pointer'>
          <GoPlus className='text-white text-xl' />
          <span className='text-white text-sm font-medium'>Create</span>
        </button>
        <button className='p-2 rounded-full hover:bg-[#272727] transition-colors cursor-pointer bg-transparent'>
          <IoNotificationsOutline className='text-white text-xl' />
        </button>
        <button className='ml-1 w-8 h-8 rounded-full bg-purple-600 flex items-center justify-center text-white text-sm font-medium cursor-pointer'>
          G
        </button>
      </div>
    </header>
  );
};

export default Header;
