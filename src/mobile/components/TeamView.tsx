import { ArrowRight, Mail, MessageCircle, Phone, Search, Star, X } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Separator } from '@/components/ui/separator';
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
    <>
      <div className="view-header">
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="circle-btn min-h-11 min-w-11"
          aria-label="חזור"
          onClick={onBack}
        >
          <ArrowRight className="size-[var(--icon-md)]" aria-hidden="true" />
        </Button>
        <h1>אנשי קשר</h1>
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="action-chip-btn max-md:min-h-11"
          id="btn-fav-filter"
          aria-pressed={snapshot.favOnly}
          onClick={onToggleFavOnly}
        >
          ★ מועדפים
        </Button>
      </div>

      <div className="search-bar">
        <Search className="size-4 shrink-0 text-[var(--text-muted)]" aria-hidden="true" />
        <Input
          type="text"
          id="ct-search-input"
          value={snapshot.search}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="חיפוש איש קשר, תחום או ספק..."
          aria-label="חיפוש אנשי קשר"
          className="h-auto border-0 bg-transparent px-0 py-0 text-base shadow-none focus-visible:ring-0 md:text-sm"
        />
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className={cn('search-clear-btn min-h-11 min-w-11 md:min-h-9 md:min-w-9', snapshot.search.trim() && 'visible')}
          id="ct-search-clear"
          aria-label="נקה חיפוש"
          onClick={() => onSearchChange('')}
        >
          <X className="size-4" aria-hidden="true" />
        </Button>
      </div>

      <div id="contacts-grouped-wrap">
        {!snapshot.groups.length ? (
          <div className="empty-state">
            {snapshot.favOnly && !snapshot.search.trim()
              ? 'טרם סומנו אנשי קשר כמועדפים'
              : `לא נמצאו אנשי קשר עבור "${snapshot.search}"`}
          </div>
        ) : (
          <Card className="contacts-list-card gap-0 overflow-hidden p-0">
            {snapshot.groups.map((g, gi) => (
              <div key={g.domain} className="contact-group">
                {gi > 0 && <Separator className="contacts-group-divider" />}
                <div className="contacts-group-head">
                  {g.domain}
                  <Badge variant="outline" className="contact-count">
                    <span dir="ltr">{g.items.length}</span>
                  </Badge>
                </div>
                {g.items.map((c) => (
                  <div
                    key={c.favKey}
                    className={cn('ct-row', c.isLast && 'last-in-group')}
                  >
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="star-btn min-h-11 min-w-11"
                      aria-label="מועדף"
                      aria-pressed={c.isFav}
                      onClick={() => onToggleFavorite(c.favKey, !c.isFav)}
                    >
                      <Star className="size-[var(--icon-md)]" aria-hidden="true" />
                    </Button>
                    <div className="ct-main">
                      <button
                        type="button"
                        className="ct-name-btn"
                        onClick={() => onOpenContact(c.personIdx)}
                      >
                        {c.name}
                      </button>
                      {c.phone && <span className="ct-phone-txt ltr-val">{c.phone}</span>}
                    </div>
                    {(c.canCall || c.canWa || c.canMail) && (
                      <div className="ct-actions">
                        {c.canCall && (
                          <a
                            className="ct-icon-btn act-call min-h-11 min-w-11"
                            href={`tel:${c.telHref}`}
                            aria-label={`חיוג אל ${c.name}`}
                            onClick={() => onContactAction('חיוג', c.name, c.phone)}
                          >
                            <Phone className="size-[var(--icon-md)]" aria-hidden="true" />
                          </a>
                        )}
                        {c.canWa && (
                          <a
                            className="ct-icon-btn act-wa min-h-11 min-w-11"
                            href={`https://wa.me/${c.waNumber}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label={`וואטסאפ אל ${c.name}`}
                            onClick={() => onContactAction('וואטסאפ', c.name, c.phone)}
                          >
                            <MessageCircle className="size-[var(--icon-md)]" aria-hidden="true" />
                          </a>
                        )}
                        {c.canMail && (
                          <a
                            className="ct-icon-btn act-mail min-h-11 min-w-11"
                            href={`mailto:${c.email}`}
                            aria-label={`אימייל אל ${c.name}`}
                            onClick={() => onContactAction('אימייל', c.name, c.email)}
                          >
                            <Mail className="size-[var(--icon-md)]" aria-hidden="true" />
                          </a>
                        )}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            ))}
          </Card>
        )}
      </div>

      <div className="hint-caption">
        סמלי חיוג, וואטסאפ ואימייל מוצגים רק כשקיימים פרטים אמיתיים
      </div>
    </>
  );
}
