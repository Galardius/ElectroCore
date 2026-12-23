import { ArrowRight, Mail, MessageCircle, Phone, Star } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ListSearch } from './ListSearch';
import { cn } from '@/lib/utils';
import type { TeamSnapshot } from '../types/viewsBridge';

export interface TeamViewProps {
  snapshot: TeamSnapshot;
  onBack: () => void;
  onToggleFavOnly: () => void;
  onSearchChange: (q: string) => void;
  onToggleFavorite: (favKey: string, nextSelected: boolean) => void;
  onOpenContact: (personIdx: number) => void;
  onContactAction: (action: string, name: string, val: string) => void;
}

export function TeamView({
  snapshot,
  onBack,
  onToggleFavOnly,
  onSearchChange,
  onToggleFavorite,
  onOpenContact,
  onContactAction,
}: TeamViewProps) {
  return (
    <div className="flex w-full flex-col gap-6" dir="rtl">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div className="flex min-w-0 items-center gap-3">
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="circle-btn min-h-11 min-w-11 shrink-0 min-[769px]:hidden"
            aria-label="חזור"
            onClick={onBack}
          >
            <ArrowRight className="size-[var(--icon-md)]" aria-hidden="true" />
          </Button>
          <h1 className="m-0 text-[length:var(--text-page)] leading-tight font-bold tracking-tight text-[var(--eh-text)]">
            אנשי קשר
          </h1>
          <Button
            type="button"
            variant="outline"
            size="sm"
            className={cn(
              'action-chip-btn max-md:min-h-11 shrink-0 rounded-full border border-[var(--eh-hairline)] bg-[var(--eh-surface)] px-3.5 shadow-[var(--elev-raised-sm)] transition-all dark:border-white/[0.07]',
              snapshot.favOnly &&
                'border-[var(--eh-led-hairline)] text-[var(--accent-text)] shadow-[var(--led-glow-active)]',
            )}
            id="btn-fav-filter"
            aria-pressed={snapshot.favOnly}
            onClick={onToggleFavOnly}
          >
            ★ מועדפים
          </Button>
        </div>

        <div className="w-full md:max-w-md md:flex-1 [&_.search-bar]:m-0 [&_.search-bar]:max-w-none [&_.search-bar]:rounded-[20px] [&_.search-bar]:border [&_.search-bar]:border-[var(--eh-hairline)] [&_.search-bar]:bg-[var(--eh-surface-in)] [&_.search-bar]:shadow-[var(--elev-inset)]">
          <ListSearch
            prefix="ct"
            label="חיפוש אנשי קשר"
            placeholder="חיפוש איש קשר, תחום או ספק..."
            value={snapshot.search}
            onChange={onSearchChange}
          />
        </div>
      </div>

      <div id="contacts-grouped-wrap" className="w-full">
        {!snapshot.groups.length ? (
          <div className="empty-state rounded-[20px] border border-[var(--eh-hairline)] bg-[var(--eh-surface)] py-10 text-center text-sm text-[var(--eh-text-muted)] shadow-[var(--elev-raised)] dark:border-white/[0.07]">
            {snapshot.favOnly && !snapshot.search.trim()
              ? 'טרם סומנו אנשי קשר כמועדפים'
              : `לא נמצאו אנשי קשר עבור "${snapshot.search}"`}
          </div>
        ) : (
          <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-2">
            {snapshot.groups.map((g) => (
              <section
                key={g.domain}
                className="overflow-hidden rounded-[20px] border border-[var(--eh-hairline)] bg-[var(--eh-surface)] shadow-[var(--elev-raised)] dark:border-white/[0.07]"
              >
                <div className="flex items-center justify-between gap-3 border-b border-[var(--eh-hairline)] px-5 py-3.5 dark:border-white/[0.07]">
                  <h2 className="m-0 text-base font-semibold tracking-tight text-[var(--eh-text)]">
                    {g.domain}
                  </h2>
                  <Badge
                    variant="outline"
                    className="num-mono inline-flex h-6 min-w-8 items-center justify-center rounded-full border border-[var(--eh-hairline)] bg-[var(--eh-surface-in)] px-2.5 text-xs font-semibold text-[var(--eh-text)] shadow-[var(--elev-inset-sm)] dark:border-white/[0.07]"
                  >
                    <span dir="ltr">{g.items.length}</span>
                  </Badge>
                </div>

                <div className="divide-y divide-[var(--eh-hairline)] dark:divide-white/[0.06]">
                  {g.items.map((c) => (
                    <div
                      key={c.favKey}
                      className="flex items-center justify-between gap-3 px-4 py-2.5 transition-colors hover:bg-[var(--eh-surface-hover)] sm:px-5"
                    >
                      {/* Right side (RTL start): Star + Contact Name */}
                      <div className="flex min-w-0 flex-1 items-center gap-2">
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          className={cn(
                            'star-btn size-9 min-h-11 min-w-11 shrink-0 rounded-xl transition-colors sm:min-h-9 sm:min-w-9',
                            c.isFav
                              ? 'text-amber-500 hover:text-amber-400'
                              : 'text-[var(--eh-text-muted)] hover:text-[var(--eh-text)]',
                          )}
                          aria-label="מועדף"
                          aria-pressed={c.isFav}
                          onClick={() => onToggleFavorite(c.favKey, !c.isFav)}
                        >
                          <Star
                            className="size-[var(--icon-md)]"
                            fill={c.isFav ? 'currentColor' : 'none'}
                            aria-hidden="true"
                          />
                        </Button>
                        <button
                          type="button"
                          className="min-w-0 flex-1 truncate bg-transparent p-0 text-start text-[15px] font-medium text-[var(--eh-text)] transition-colors hover:text-[var(--accent-text)] focus-visible:outline-none"
                          onClick={() => onOpenContact(c.personIdx)}
                        >
                          {c.name}
                        </button>
                      </div>

                      {/* Left side (RTL end): Monospace Phone + Tactile Action Buttons */}
                      <div className="flex shrink-0 items-center gap-2.5">
                        {c.phone && (
                          <span
                            className="num-mono hidden whitespace-nowrap text-sm font-medium text-[var(--eh-text-muted)] sm:inline-block"
                            dir="ltr"
                          >
                            {c.phone}
                          </span>
                        )}
                        {(c.canCall || c.canWa || c.canMail) && (
                          <div className="flex shrink-0 items-center gap-1.5">
                            {c.canCall && (
                              <a
                                className="inline-flex size-9 min-h-11 min-w-11 items-center justify-center rounded-xl border border-[var(--eh-hairline)] bg-[var(--eh-surface)] text-[var(--eh-text)] shadow-[var(--elev-raised-sm)] transition-all hover:border-[var(--eh-led-hairline)] hover:text-[var(--accent-text)] active:scale-95 active:shadow-[var(--elev-inset-sm)] sm:min-h-9 sm:min-w-9 dark:border-white/[0.08]"
                                href={`tel:${c.telHref}`}
                                aria-label={`חיוג אל ${c.name}`}
                                onClick={() => onContactAction('חיוג', c.name, c.phone)}
                              >
                                <Phone className="size-4" aria-hidden="true" />
                              </a>
                            )}
                            {c.canWa && (
                              <a
                                className="inline-flex size-9 min-h-11 min-w-11 items-center justify-center rounded-xl border border-[var(--eh-hairline)] bg-[var(--eh-surface)] text-[var(--eh-wa-icon)] shadow-[var(--elev-raised-sm)] transition-all hover:border-[var(--eh-wa-icon)]/45 active:scale-95 active:shadow-[var(--elev-inset-sm)] sm:min-h-9 sm:min-w-9 dark:border-white/[0.08]"
                                href={`https://wa.me/${c.waNumber}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                aria-label={`וואטסאפ אל ${c.name}`}
                                onClick={() => onContactAction('וואטסאפ', c.name, c.phone)}
                              >
                                <MessageCircle className="size-4" aria-hidden="true" />
                              </a>
                            )}
                            {c.canMail && (
                              <a
                                className="inline-flex size-9 min-h-11 min-w-11 items-center justify-center rounded-xl border border-[var(--eh-hairline)] bg-[var(--eh-surface)] text-[var(--eh-text-muted)] shadow-[var(--elev-raised-sm)] transition-all hover:border-[var(--eh-led-hairline)] hover:text-[var(--accent-text)] active:scale-95 active:shadow-[var(--elev-inset-sm)] sm:min-h-9 sm:min-w-9 dark:border-white/[0.08]"
                                href={`mailto:${c.email}`}
                                aria-label={`אימייל אל ${c.name}`}
                                onClick={() => onContactAction('אימייל', c.name, c.email)}
                              >
                                <Mail className="size-4" aria-hidden="true" />
                              </a>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            ))}
          </div>
        )}
      </div>

      <div className="hint-caption text-xs text-[var(--eh-text-muted)]">
        סמלי חיוג, וואטסאפ ואימייל מוצגים רק כשקיימים פרטים אמיתיים
      </div>
    </div>
  );
}
