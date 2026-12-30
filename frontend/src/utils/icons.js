import {
  Code2,
  FileText,
  MapPin,
  ShoppingBag,
  Link2,
  ClipboardCheck,
  Search,
  BarChart3,
  Globe,
  TrendingUp,
  Layers,
  ShieldCheck,
  Megaphone,
  Target,
  Monitor,
} from 'lucide-react';

const ICON_MAP = {
  Code2,
  FileText,
  MapPin,
  ShoppingBag,
  Link2,
  ClipboardCheck,
  Search,
  BarChart3,
  Globe,
  TrendingUp,
  Layers,
  ShieldCheck,
  Megaphone,
  Target,
  Monitor,
};

export function getServiceIcon(name) {
  return ICON_MAP[name] || Search;
}
