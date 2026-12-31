import ProductTourPreview from "@/components/product-tour/examples/preview";

/** The first example of the docs page, on a phone's screen. */
export default function ProductTourPreviewPage() {
  return (
    <main className="flex flex-1 flex-col gap-3 p-3">
      <ProductTourPreview />
      {/* Grey shapes in place of the app's own content. */}
      <div aria-hidden="true" className="h-28 rounded-2xl bg-butterui-raised" />
      <div aria-hidden="true" className="h-28 rounded-2xl bg-butterui-raised" />
    </main>
  );
}
