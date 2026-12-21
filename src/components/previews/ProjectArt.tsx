import type { ProjectSlug } from '../../data/projects';
import { AttentionPreview } from './AttentionPreview';
import { LedgerPreview } from './LedgerPreview';
import { TypefieldPreview } from './TypefieldPreview';
import { ArchivePreview } from './ArchivePreview';

interface ProjectArtProps {
  slug: ProjectSlug;
  running: boolean;
}

/**
 * Interactive study plates only. Shipped projects (product / tool) use the
 * RealProjectPreview screenshot surface and never render generated UI here.
 */
export function ProjectArt({ slug, running }: ProjectArtProps) {
  switch (slug) {
    case 'attention-atlas':
      return <AttentionPreview running={running} />;
    case 'ledgerline':
      return <LedgerPreview running={running} />;
    case 'typefield':
      return <TypefieldPreview running={running} />;
    case 'data-driven-homepage':
      return <ArchivePreview running={running} />;
    default:
      return null;
  }
}
