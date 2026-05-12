import {
  SiInstagram,
  SiWhatsapp,
  SiMessenger,
  SiTiktok,
  SiGooglecalendar,
} from '@icons-pack/react-simple-icons'

const PLATFORM_CONFIG = {
  instagram: { Icon: SiInstagram, color: '#E4405F', label: 'Instagram' },
  whatsapp: { Icon: SiWhatsapp, color: '#25D366', label: 'WhatsApp' },
  messenger: { Icon: SiMessenger, color: '#0078FF', label: 'Messenger' },
  tiktok: { Icon: SiTiktok, color: '#000000', label: 'TikTok' },
  google_calendar: { Icon: SiGooglecalendar, color: '#4285F4', label: 'Google Calendar' },
} as const

type Platform = keyof typeof PLATFORM_CONFIG

interface PlatformIconProps {
  platform: string
  size?: number
  className?: string
}

export function PlatformIcon({ platform, size = 16, className }: PlatformIconProps) {
  const config = PLATFORM_CONFIG[platform as Platform]
  if (!config) return null
  const { Icon, color, label } = config
  return (
    <Icon
      size={size}
      style={{ color }}
      title={label}
      className={className}
    />
  )
}

export function getPlatformLabel(platform: string): string {
  return PLATFORM_CONFIG[platform as Platform]?.label ?? platform
}
