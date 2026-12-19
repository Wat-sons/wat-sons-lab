import type { ProjectSlug } from '../../data/projects';
import { FlightyPreview } from './FlightyPreview';
import { XcpcPreview } from './XcpcPreview';
import { AttentionPreview } from './AttentionPreview';
import { LedgerPreview } from './LedgerPreview';
import { TypefieldPreview } from './TypefieldPreview';

interface ProjectArtProps {
  slug: ProjectSlug;
  running: boolean;
}

export function ProjectArt({ slug, running }: ProjectArtProps) {
  switch (slug) {
    case 'flightly':
      return <FlightyPreview running={running} />;
    case 'xcpc-vp-tracker':
      return <XcpcPreview running={running} />;
    case 'attention-atlas':
      return <AttentionPreview running={running} />;
    case 'ledgerline':
      return <LedgerPreview running={running} />;
    case 'typefield':
      return <TypefieldPreview running={running} />;
  }
}
