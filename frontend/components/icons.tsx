import type { ComponentType, SVGProps } from "react";
import {
  AdjustmentsHorizontalIcon,
  ArrowDownTrayIcon,
  ArrowTrendingDownIcon,
  ArrowTrendingUpIcon,
  ArrowUpRightIcon as HeroArrowUpRightIcon,
  BanknotesIcon,
  Bars3Icon,
  BellIcon as HeroBellIcon,
  BoltIcon,
  BookmarkIcon as HeroBookmarkIcon,
  BuildingLibraryIcon,
  BuildingOffice2Icon,
  CalendarIcon as HeroCalendarIcon,
  ChatBubbleLeftIcon,
  CheckCircleIcon as HeroCheckCircleIcon,
  CheckIcon as HeroCheckIcon,
  ChevronDownIcon as HeroChevronDownIcon,
  ChevronRightIcon as HeroChevronRightIcon,
  ChevronUpIcon as HeroChevronUpIcon,
  CircleStackIcon,
  ClipboardDocumentIcon,
  ClockIcon as HeroClockIcon,
  Cog6ToothIcon,
  CpuChipIcon,
  CurrencyDollarIcon,
  DevicePhoneMobileIcon,
  DocumentTextIcon,
  EnvelopeIcon,
  ExclamationCircleIcon,
  EyeIcon as HeroEyeIcon,
  FireIcon,
  FlagIcon as HeroFlagIcon,
  FunnelIcon,
  GiftIcon as HeroGiftIcon,
  GlobeAltIcon,
  HomeIcon as HeroHomeIcon,
  ListBulletIcon,
  LockClosedIcon,
  MagnifyingGlassIcon,
  MoonIcon as HeroMoonIcon,
  NewspaperIcon,
  PaperAirplaneIcon,
  PlayIcon as HeroPlayIcon,
  PuzzlePieceIcon,
  ReceiptPercentIcon,
  ShareIcon,
  ShieldCheckIcon,
  SparklesIcon as HeroSparklesIcon,
  Squares2X2Icon,
  StarIcon as HeroStarIcon,
  SunIcon as HeroSunIcon,
  TrashIcon,
  TrophyIcon as HeroTrophyIcon,
  UserIcon as HeroUserIcon,
  UserPlusIcon,
  ViewfinderCircleIcon,
  XCircleIcon as HeroXCircleIcon,
  XMarkIcon,
} from "@heroicons/react/24/outline";

type P = SVGProps<SVGSVGElement>;

function wrap(Icon: ComponentType<P>) {
  return function WrappedIcon({ width = 18, height = 18, ...rest }: P) {
    return <Icon width={width} height={height} aria-hidden="true" {...rest} />;
  };
}

export const SearchIcon = wrap(MagnifyingGlassIcon);
export const BellIcon = wrap(HeroBellIcon);
export const FilterIcon = wrap(FunnelIcon);
export const GridIcon = wrap(Squares2X2Icon);
export const ListIcon = wrap(ListBulletIcon);
export const CommentIcon = wrap(ChatBubbleLeftIcon);
export const StarIcon = wrap(HeroStarIcon);
export const GiftIcon = wrap(HeroGiftIcon);
export const PulseIcon = wrap(BoltIcon);
export const HomeIcon = wrap(HeroHomeIcon);
export const BallIcon = wrap(GlobeAltIcon);
export const MenuIcon = wrap(Bars3Icon);
export const ChevronDownIcon = wrap(HeroChevronDownIcon);
export const ChevronRightIcon = wrap(HeroChevronRightIcon);
export const ChevronUpIcon = wrap(HeroChevronUpIcon);
export const CheckIcon = wrap(HeroCheckIcon);
export const XIcon = wrap(XMarkIcon);
export const TrendUpIcon = wrap(ArrowTrendingUpIcon);
export const TrendDownIcon = wrap(ArrowTrendingDownIcon);
export const SparkIcon = wrap(HeroSparklesIcon);
export const SparklesIcon = wrap(HeroSparklesIcon);
export const PlayIcon = wrap(HeroPlayIcon);
export const CalendarIcon = wrap(HeroCalendarIcon);
export const LandmarkIcon = wrap(BuildingLibraryIcon);
export const PercentIcon = wrap(ReceiptPercentIcon);
export const PhoneIcon = wrap(DevicePhoneMobileIcon);
export const BitcoinIcon = wrap(CurrencyDollarIcon);
export const TrophyIcon = wrap(HeroTrophyIcon);
export const RunnerIcon = wrap(FireIcon);
export const WheatIcon = wrap(HeroSparklesIcon);
export const MailIcon = wrap(EnvelopeIcon);
export const EyeIcon = wrap(HeroEyeIcon);
export const LockIcon = wrap(LockClosedIcon);
export const SettingsIcon = wrap(Cog6ToothIcon);
export const NewsIcon = wrap(NewspaperIcon);
export const FlagIcon = wrap(HeroFlagIcon);
export const BookmarkIcon = wrap(HeroBookmarkIcon);
export const GamepadIcon = wrap(PuzzlePieceIcon);
export const FootballIcon = wrap(GlobeAltIcon);
export const BasketballIcon = wrap(GlobeAltIcon);
export const TennisIcon = wrap(GlobeAltIcon);
export const RugbyIcon = wrap(HeroTrophyIcon);
export const CricketIcon = wrap(HeroTrophyIcon);
export const VirtualsIcon = wrap(CpuChipIcon);
export const ActivityIcon = wrap(BoltIcon);
export const ClockIcon = wrap(HeroClockIcon);
export const Trash2Icon = wrap(TrashIcon);
export const Share2Icon = wrap(ShareIcon);
export const CopyIcon = wrap(ClipboardDocumentIcon);
export const CheckCircleIcon = wrap(HeroCheckCircleIcon);
export const XCircleIcon = wrap(HeroXCircleIcon);
export const AlertCircleIcon = wrap(ExclamationCircleIcon);
export const SlidersIcon = wrap(AdjustmentsHorizontalIcon);
export const FileTextIcon = wrap(DocumentTextIcon);
export const ShieldIcon = wrap(ShieldCheckIcon);
export const CoinsIcon = wrap(BanknotesIcon);
export const DownloadIcon = wrap(ArrowDownTrayIcon);
export const PlaneIcon = wrap(PaperAirplaneIcon);
export const DiscIcon = wrap(CircleStackIcon);
export const CastleIcon = wrap(BuildingOffice2Icon);
export const UserIcon = wrap(HeroUserIcon);
export const BotIcon = wrap(CpuChipIcon);
export const ZapIcon = wrap(BoltIcon);
export const CrownIcon = wrap(HeroTrophyIcon);
export const CrosshairIcon = wrap(ViewfinderCircleIcon);
export const UserCheckIcon = wrap(UserPlusIcon);
export const SunIcon = wrap(HeroSunIcon);
export const MoonIcon = wrap(HeroMoonIcon);
export const ArrowUpRightIcon = wrap(HeroArrowUpRightIcon);
