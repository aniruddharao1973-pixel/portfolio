import { EditableBlock } from '../cms/EditableBlock.jsx';
import { DotGridBackground } from '../ui/DotGridBackground.jsx';

export function SectionHeader({
  eyebrowBlock,
  headingBlock,
  subtitleBlock,
  onBlockUpdated,
  className = '',
  centered = false,
}) {
  return (
    <div
      className={`relative overflow-hidden rounded-[28px] bg-white/75 backdrop-blur-md border border-white/85 shadow-[0_14px_40px_-22px_rgba(15,23,42,0.16),inset_0_1px_0_rgba(255,255,255,0.9)] px-6 sm:px-9 py-7 sm:py-9 space-y-4 ${
        centered ? 'text-center max-w-3xl mx-auto' : 'max-w-4xl'
      } ${className}`}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r from-cobalt via-indigo-500 to-emerald opacity-75"
      />
      <DotGridBackground className="opacity-65" />

      <div className="relative z-10 space-y-3.5">
        {eyebrowBlock && (
          <span className="inline-block px-3.5 py-1 rounded-full bg-cobalt/[0.09] border border-cobalt/15 text-cobalt">
            <EditableBlock
              block={eyebrowBlock.block}
              value={eyebrowBlock.value}
              as="span"
              className="eyebrow-label"
              onUpdated={onBlockUpdated}
            />
          </span>
        )}
        {headingBlock && (
          <EditableBlock
            block={headingBlock.block}
            value={headingBlock.value}
            as="h1"
            className="font-display text-3xl sm:text-5xl font-semibold text-ink leading-[1.1] tracking-[-0.035em]"
            onUpdated={onBlockUpdated}
          />
        )}
        {subtitleBlock && (
          <EditableBlock
            block={subtitleBlock.block}
            value={subtitleBlock.value}
            as="p"
            multiline
            className="text-base sm:text-lg text-muted leading-relaxed"
            onUpdated={onBlockUpdated}
          />
        )}
      </div>
    </div>
  );
}
