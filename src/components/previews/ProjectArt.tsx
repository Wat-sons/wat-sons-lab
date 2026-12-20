import type { ProjectSlug } from '../../data/projects';
import { FlightyPreview } from './FlightyPreview';
import { StudyPreview } from './StudyPreview';
import { XcpcPreview } from './XcpcPreview';
import { FoodRadarPreview } from './FoodRadarPreview';
import { AttentionPreview } from './AttentionPreview';
import { LedgerPreview } from './LedgerPreview';
import { TypefieldPreview } from './TypefieldPreview';
import { ArchivePreview } from './ArchivePreview';

interface ProjectArtProps {
  slug: ProjectSlug;
  running: boolean;
}

export function ProjectArt({ slug, running }: ProjectArtProps) {
  switch (slug) {
    case 'flightly':
      return <FlightyPreview running={running} />;
    case 'study-archive':
      return <StudyPreview running={running} />;
    case 'xcpc-vp-tracker':
      return <XcpcPreview running={running} />;
    case 'food-price-radar':
      return <FoodRadarPreview running={running} />;
    case 'attention-atlas':
      return <AttentionPreview running={running} />;
    case 'ledgerline':
      return <LedgerPreview running={running} />;
    case 'typefield':
      return <TypefieldPreview running={running} />;
    case 'data-driven-homepage':
      return <ArchivePreview running={running} />;
  }
}
