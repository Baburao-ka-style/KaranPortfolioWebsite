import { ReflowDemo } from "./ReflowDemo";
import { SectionHeading } from "./SectionHeading";

export function EveryScreen() {
  return (
    <section aria-labelledby="screens-title" className="py-24 md:py-32">
      <div className="mx-auto max-w-6xl px-4 md:px-8">
        <SectionHeading
          index="02"
          label="Responsive"
          titleId="screens-title"
          title="One site, every screen."
          intro="Most of your customers will see your site on a phone. Drag this page from desktop width down to phone width and watch it rearrange itself, the same way every site I build does."
        />
        <ReflowDemo />
      </div>
    </section>
  );
}
