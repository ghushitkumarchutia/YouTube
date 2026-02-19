import { NavLink, useLocation } from "react-router-dom";
import { GoHome, GoHomeFill } from "react-icons/go";
import {
  MdOutlineSubscriptions,
  MdOutlineWatchLater,
  MdOutlineThumbUp,
  MdOutlineSportsEsports,
  MdOutlineNewspaper,
  MdOutlinePodcasts,
  MdSettings,
  MdOutlineFlag,
  MdOutlineFeedback,
  MdOutlineHelpOutline,
} from "react-icons/md";
import { SiYoutubeshorts } from "react-icons/si";
import {
  PiFilmSlate,
  PiTrendUp,
  PiMusicNote,
  PiLightbulb,
} from "react-icons/pi";
import { BiHistory } from "react-icons/bi";
import {
  RiShoppingBag3Line,
  RiPlayListLine,
  RiVideoLine,
} from "react-icons/ri";
import { IoChevronForward, IoChevronDown } from "react-icons/io5";
import { FaYoutube } from "react-icons/fa";
import { useState } from "react";

const SidebarItem = ({
  to,
  icon: Icon,
  activeIcon: ActiveIcon,
  label,
  isActive,
  onClick,
  collapsed,
}) => {
  const content = (
    <div
      className={`flex items-center gap-6 px-3 py-2 rounded-lg cursor-pointer transition-colors text-sm ${
        isActive ? "bg-[#272727] font-medium" : "hover:bg-[#272727]"
      } ${collapsed ? "justify-center px-0 py-3 gap-0 flex-col" : ""}`}
      onClick={onClick}
    >
      <span className='text-xl shrink-0'>
        {isActive && ActiveIcon ? <ActiveIcon /> : <Icon />}
      </span>
      <span
        className={`${collapsed ? "text-[10px] mt-1" : "text-sm"} whitespace-nowrap overflow-hidden`}
      >
        {label}
      </span>
    </div>
  );

  if (to) {
    return (
      <NavLink to={to} className='no-underline text-white'>
        {content}
      </NavLink>
    );
  }
  return content;
};

const SidebarSection = ({
  title,
  children,
  showMore,
  onShowMore,
  collapsed,
}) => {
  if (collapsed) return null;
  return (
    <div className='py-3 border-b border-[#333]'>
      {title && (
        <h3 className='px-3 pb-1 text-base font-medium text-white flex items-center gap-1 cursor-pointer hover:text-white'>
          {title} <IoChevronForward className='text-sm' />
        </h3>
      )}
      {children}
      {showMore && (
        <button
          onClick={onShowMore}
          className='flex items-center gap-6 px-3 py-2 w-full text-sm text-[#f1f1f1] hover:bg-[#272727] rounded-lg transition-colors cursor-pointer bg-transparent border-none'
        >
          <IoChevronDown className='text-xl shrink-0' />
          <span>Show more</span>
        </button>
      )}
    </div>
  );
};

const SubscriptionItem = ({ name, color, isLive }) => (
  <div className='flex items-center gap-6 px-3 py-1.5 rounded-lg cursor-pointer hover:bg-[#272727] transition-colors'>
    <div
      className='w-6 h-6 rounded-full flex items-center justify-center text-white text-[10px] font-medium shrink-0'
      style={{ backgroundColor: color }}
    >
      {name.charAt(0)}
    </div>
    <span className='text-sm truncate flex-1'>{name}</span>
    {isLive && (
      <span className='w-1.5 h-1.5 rounded-full bg-blue-500 shrink-0'></span>
    )}
  </div>
);

const Sidebar = ({ isOpen }) => {
  const location = useLocation();
  const [showMoreSubs, setShowMoreSubs] = useState(false);

  const isWatchPage = location.pathname.startsWith("/watch");

  if (isWatchPage) return null;

  const collapsed = !isOpen;

  const subscriptions = [
    { name: "StudyIQ IAS", color: "#c62828", isLive: true },
    { name: "BBF LIVE", color: "#1565c0", isLive: false },
    { name: "Piyush Garg", color: "#4a148c", isLive: false },
    { name: "Jaeger Z999", color: "#00695c", isLive: false },
    { name: "Sheryians Codi...", color: "#bf360c", isLive: false },
    { name: "KnowledgeGATE ...", color: "#1a237e", isLive: false },
    { name: "Peacock", color: "#6a1b9a", isLive: false },
  ];

  const moreSubscriptions = [
    { name: "Fireship", color: "#e65100", isLive: false },
    { name: "Traversy Media", color: "#2e7d32", isLive: false },
    { name: "The Net Ninja", color: "#0d47a1", isLive: false },
  ];

  if (collapsed) {
    return (
      <aside className='w-[72px] shrink-0 bg-[#0f0f0f] overflow-y-auto flex flex-col items-center pt-1 pb-4'>
        <SidebarItem
          to='/'
          icon={GoHome}
          activeIcon={GoHomeFill}
          label='Home'
          isActive={location.pathname === "/"}
          collapsed
        />
        <div className='flex flex-col items-center gap-0 px-0 py-3 cursor-pointer hover:bg-[#272727] rounded-lg transition-colors w-full'>
          <SiYoutubeshorts className='text-xl text-white' />
          <span className='text-[10px] mt-1 text-white'>Shorts</span>
        </div>
        <div className='flex flex-col items-center gap-0 px-0 py-3 cursor-pointer hover:bg-[#272727] rounded-lg transition-colors w-full'>
          <MdOutlineSubscriptions className='text-xl text-white' />
          <span className='text-[10px] mt-1 text-white'>Subscriptions</span>
        </div>
        <div className='border-b border-[#333] w-full my-1'></div>
        <NavLink
          to='/history'
          className='flex flex-col items-center gap-0 px-0 py-3 cursor-pointer hover:bg-[#272727] rounded-lg transition-colors w-full no-underline text-white'
        >
          <BiHistory className='text-xl' />
          <span className='text-[10px] mt-1'>History</span>
        </NavLink>
      </aside>
    );
  }

  return (
    <aside className='w-[240px] shrink-0 bg-[#0f0f0f] overflow-y-auto pb-8 px-3'>
      <div className='py-3 border-b border-[#333]'>
        <SidebarItem
          to='/'
          icon={GoHome}
          activeIcon={GoHomeFill}
          label='Home'
          isActive={location.pathname === "/"}
        />
        <div className='flex items-center gap-6 px-3 py-2 rounded-lg cursor-pointer hover:bg-[#272727] transition-colors'>
          <SiYoutubeshorts className='text-xl shrink-0 text-white' />
          <span className='text-sm'>Shorts</span>
        </div>
        <div className='flex items-center gap-6 px-3 py-2 rounded-lg cursor-pointer hover:bg-[#272727] transition-colors'>
          <MdOutlineSubscriptions className='text-xl shrink-0' />
          <span className='text-sm'>Subscriptions</span>
        </div>
      </div>

      <SidebarSection title='Subscriptions'>
        {subscriptions.map((sub) => (
          <SubscriptionItem key={sub.name} {...sub} />
        ))}
        {showMoreSubs &&
          moreSubscriptions.map((sub) => (
            <SubscriptionItem key={sub.name} {...sub} />
          ))}
        {!showMoreSubs && (
          <button
            onClick={() => setShowMoreSubs(true)}
            className='flex items-center gap-6 px-3 py-2 w-full text-sm text-[#f1f1f1] hover:bg-[#272727] rounded-lg transition-colors cursor-pointer bg-transparent border-none'
          >
            <IoChevronDown className='text-xl shrink-0' />
            <span>Show more</span>
          </button>
        )}
      </SidebarSection>

      <div className='py-3 border-b border-[#333]'>
        <h3 className='px-3 pb-1 text-base font-medium text-white flex items-center gap-1 cursor-pointer'>
          You <IoChevronForward className='text-sm' />
        </h3>
        <SidebarItem
          to='/history'
          icon={BiHistory}
          label='History'
          isActive={location.pathname === "/history"}
        />
        <SidebarItem icon={RiPlayListLine} label='Playlists' />
        <SidebarItem icon={MdOutlineWatchLater} label='Watch Later' />
        <SidebarItem icon={MdOutlineThumbUp} label='Liked videos' />
        <SidebarItem icon={RiVideoLine} label='Your videos' />
      </div>

      <div className='py-3 border-b border-[#333]'>
        <h3 className='px-3 pb-1 text-base font-medium text-white'>Explore</h3>
        <SidebarItem icon={PiTrendUp} label='Trending' />
        <SidebarItem icon={RiShoppingBag3Line} label='Shopping' />
        <SidebarItem icon={PiMusicNote} label='Music' />
        <SidebarItem icon={PiFilmSlate} label='Films' />
        <SidebarItem icon={MdOutlineSportsEsports} label='Gaming' />
        <SidebarItem icon={MdOutlineNewspaper} label='News' />
        <SidebarItem icon={PiLightbulb} label='Learning' />
        <SidebarItem icon={MdOutlinePodcasts} label='Podcasts' />
        <button className='flex items-center gap-6 px-3 py-2 w-full text-sm text-[#f1f1f1] hover:bg-[#272727] rounded-lg transition-colors cursor-pointer bg-transparent border-none'>
          <IoChevronDown className='text-xl shrink-0' />
          <span>Show more</span>
        </button>
      </div>

      <div className='py-3 border-b border-[#333]'>
        <h3 className='px-3 pb-1 text-base font-medium text-white'>
          More from YouTube
        </h3>
        <div className='flex items-center gap-6 px-3 py-2 rounded-lg cursor-pointer hover:bg-[#272727] transition-colors'>
          <FaYoutube className='text-xl text-red-600 shrink-0' />
          <span className='text-sm'>YouTube Studio</span>
        </div>
        <div className='flex items-center gap-6 px-3 py-2 rounded-lg cursor-pointer hover:bg-[#272727] transition-colors'>
          <FaYoutube className='text-xl text-red-600 shrink-0' />
          <span className='text-sm'>YouTube Music</span>
        </div>
        <div className='flex items-center gap-6 px-3 py-2 rounded-lg cursor-pointer hover:bg-[#272727] transition-colors'>
          <FaYoutube className='text-xl text-red-600 shrink-0' />
          <span className='text-sm'>YouTube Kids</span>
        </div>
      </div>

      <div className='py-3 border-b border-[#333]'>
        <SidebarItem icon={MdSettings} label='Settings' />
        <SidebarItem icon={MdOutlineFlag} label='Report history' />
        <SidebarItem icon={MdOutlineHelpOutline} label='Help' />
        <SidebarItem icon={MdOutlineFeedback} label='Send feedback' />
      </div>

      <div className='py-4 px-3'>
        <p className='text-xs text-[#717171] leading-4'>
          About Press Copyright Contact us Creators Advertise Developers
        </p>
        <p className='text-xs text-[#717171] leading-4 mt-2'>
          Terms Privacy Policy & Safety How YouTube works Test new features
        </p>
        <p className='text-xs text-[#555] mt-4'>© 2026 Google LLC</p>
      </div>
    </aside>
  );
};

export default Sidebar;
