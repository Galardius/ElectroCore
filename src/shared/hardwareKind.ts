export type HardwareKind = 'chamber' | 'pump' | 'motor' | 'valve';

export function resolveHardwareKind(label: string): HardwareKind {
  const text = label.toLowerCase();
  if (
    text.includes('עיקור') ||
    text.includes('אוטוקלב') ||
    text.includes('קיטור') ||
    text.includes('steril') ||
    text.includes('autoclave')
  ) {
    return 'chamber';
  }
  if (
    text.includes('מים') ||
    text.includes('משאב') ||
    text.includes('שטיפה') ||
    text.includes('מדיח') ||
    text.includes('דוד') ||
    text.includes('pump') ||
    text.includes('water')
  ) {
    return 'pump';
  }
  if (
    text.includes('מעליות') ||
    text.includes('מעלונים') ||
    text.includes('מנוע') ||
    text.includes('מטבח') ||
    text.includes('מזון') ||
    text.includes('motor') ||
    text.includes('lift')
  ) {
    return 'motor';
  }
  return 'valve';
}
