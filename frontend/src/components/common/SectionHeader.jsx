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
      className={`relative overflow-hidden rounded-[28px] py-8 px-1 space-y-4 pb-10 border-b border-black/[0.06] ${
        centered ? 'text-center max-w-3xl mx-auto' : 'max-w-4xl'
      } ${className}`}
    >
      <DotGridBackground />
      {eyebrowBlock && (
        <span className="inline-block px-3 py-1 rounded-full bg-cobalt/[0.08] text-cobalt">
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
          className="font-display text-3xl sm:text-5xl font-semibold text-ink leading-[1.08] tracking-[-0.035em]"
          onUpdated={onBlockUpdated}
        />
      )}
      {subtitleBlock && (
        <EditableBlock
          block={subtitleBlock.block}
          value={subtitleBlock.value}
          as="p"
          multiline
          className="text-base sm:text-xl text-muted leading-relaxed"
          onUpdated={onBlockUpdated}
        />
      )}
    </div>
  );
}
