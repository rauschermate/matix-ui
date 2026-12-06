export default function BlocksLayout({ children }: { children: React.ReactNode }) {
  // The block demos render their own <main>, because consumers copy them as app shells.
  return (
    <div id="main" className="block-preview">
      {children}
    </div>
  );
}
