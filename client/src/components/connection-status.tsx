import { Badge } from "@/components/ui/badge";
import { Wifi, WifiOff, Loader2 } from "lucide-react";

interface ConnectionStatusProps {
  status: "connecting" | "connected" | "disconnected";
}

export default function ConnectionStatus({ status }: ConnectionStatusProps) {
  const statusConfig = {
    connecting: {
      icon: Loader2,
      text: "Connecting",
      className: "bg-status-away/10 text-status-away border-status-away/20",
      iconClassName: "animate-spin",
    },
    connected: {
      icon: Wifi,
      text: "Connected",
      className: "bg-status-online/10 text-status-online border-status-online/20",
      iconClassName: "",
    },
    disconnected: {
      icon: WifiOff,
      text: "Disconnected",
      className: "bg-status-busy/10 text-status-busy border-status-busy/20",
      iconClassName: "",
    },
  };

  const config = statusConfig[status];
  const Icon = config.icon;

  return (
    <Badge
      variant="outline"
      className={`flex items-center gap-2 ${config.className}`}
      data-testid="badge-connection-status"
    >
      <Icon className={`h-3.5 w-3.5 ${config.iconClassName}`} />
      <span className="text-xs font-medium">{config.text}</span>
    </Badge>
  );
}
