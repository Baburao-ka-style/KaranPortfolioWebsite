import { DecodeText } from "./DecodeText";

type Props = {
  index: string;
  label: string;
  title: string;
  titleId: string;
  intro?: string;
};

export function SectionHeading({ index, label, title, titleId, intro }: Props) {
  return (
    <header className="mb-12 max-w-3xl md:mb-16">
      <p className="mb-4 font-mono text-xs tracking-[0.2em] text-phosphor uppercase">
        <span className="text-faint">{`// ${index}`}</span> {label}
      </p>
      <DecodeText
        as="h2"
        id={titleId}
        text={title}
        className="block text-3xl leading-tight font-semibold tracking-tight text-balance md:text-5xl"
      />
      {intro && <p className="mt-5 text-lg text-muted text-pretty">{intro}</p>}
    </header>
  );
}
