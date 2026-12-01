import {
  Armchair, BatteryCharging, Backpack, Cctv, Cable, Cast, CircuitBoard, Computer, Cpu, Disc3, Droplet, Droplets, Fan, Gamepad2, HardDrive,
  HardDriveDownload, Headphones, Headset, Joystick, Keyboard, Laptop, LayoutGrid, Lightbulb, MemoryStick, Mic, Microchip,
  Monitor, Mouse, Network, Package, Tag, Wrench, FileText, MapPin, MessageCircle, FolderTree, House, Store, CreditCard, TreePine, Info, ShieldCheck, Lock, LockKeyhole, ChartNoAxesCombined, ScrollText, PcCase, PlugZap, Printer, RectangleHorizontal, Speaker, Usb, Webcam, Wind, type LucideIcon,
} from 'lucide-react';

const ICONS: Record<string, LucideIcon> = {
  Armchair, BatteryCharging, Backpack, Cctv, Cable, Cast, CircuitBoard, Computer, Cpu, Disc3, Droplet, Droplets, Fan, Gamepad2, HardDrive,
  HardDriveDownload, Headphones, Headset, Joystick, Keyboard, Laptop, LayoutGrid, Lightbulb, MemoryStick, Mic, Microchip,
  Monitor, Mouse, Network, Package, Tag, Wrench, FileText, MapPin, MessageCircle, FolderTree, House, Store, CreditCard, TreePine, Info, ShieldCheck, Lock, LockKeyhole, ChartNoAxesCombined, ScrollText, PcCase, PlugZap, Printer, RectangleHorizontal, Speaker, Usb, Webcam, Wind,
};

export function CategoryIcon({ name, className = 'w-4 h-4' }: { name: string; className?: string }) {
  const Icon = ICONS[name] ?? LayoutGrid;
  return <Icon className={className} aria-hidden strokeWidth={1.75} />;
}
