export function isMacPlatform(): boolean {
  if (typeof navigator === 'undefined') return false;
  const platform = (navigator as Navigator & { userAgentData?: { platform?: string } }).userAgentData?.platform;
  const source = [platform, navigator.platform, navigator.userAgent].filter(Boolean).join(' ');
  return /mac|iphone|ipad|ipod/i.test(source);
}

export function paletteShortcutLabel(): string {
  return isMacPlatform() ? '⌘ K' : 'Ctrl K';
}
