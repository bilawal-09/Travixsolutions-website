import {
  Bot,
  Clock,
  Code2,
  Compass,
  Headphones,
  Layers,
  Megaphone,
  PenTool,
  Search,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Users,
  Workflow,
} from 'lucide-react';

export function ServiceIcon({
  name,
  className = 'h-5 w-5',
}: {
  name: string;
  className?: string;
}) {
  switch (name) {
    case 'Code2':
      return <Code2 className={className} />;
    case 'Smartphone':
      return <Smartphone className={className} />;
    case 'PenTool':
      return <PenTool className={className} />;
    case 'Workflow':
      return <Workflow className={className} />;
    case 'Bot':
      return <Bot className={className} />;
    case 'Megaphone':
      return <Megaphone className={className} />;
    case 'Search':
      return <Search className={className} />;
    case 'Layers':
      return <Layers className={className} />;
    case 'Users':
      return <Users className={className} />;
    case 'Sparkles':
      return <Sparkles className={className} />;
    case 'ShieldCheck':
      return <ShieldCheck className={className} />;
    case 'Compass':
      return <Compass className={className} />;
    case 'Clock':
      return <Clock className={className} />;
    case 'Headphones':
      return <Headphones className={className} />;
    default:
      return <Code2 className={className} />;
  }
}
