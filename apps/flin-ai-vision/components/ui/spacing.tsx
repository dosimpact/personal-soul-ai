const Spacing = ({
  height = 16,
  mobileHeight = 16,
}: {
  height?: number;
  mobileHeight?: number;
}) => {
  return (
    <>
      <div className="hidden md:block" style={{ height: `${height}px` }} />
      <div
        className="block md:hidden"
        style={{ height: `${mobileHeight ?? height}px` }}
      />
    </>
  );
};

export default Spacing;
